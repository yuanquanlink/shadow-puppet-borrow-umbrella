"""Playwright browser checks with a local, synthetic camera stream."""
from http.server import SimpleHTTPRequestHandler
import json
from threading import Thread
from launch import create_server

from playwright.sync_api import expect


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


CAMERA = """() => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    window.rodX = 48;
    window.rodY = 120;
    window.color = '#ff0010';
    window.speckles = true;
    function paint() {
        ctx.fillStyle = '#bbbbaa';
        ctx.fillRect(0, 0, 320, 240);
        if (window.speckles) {
            // Isolated 1-2px noise speckles that 3x3 morphological opening must remove.
            ctx.fillStyle = window.color;
            for (let x = 10; x < 310; x += 20) ctx.fillRect(x, 8, 2, 2);
            for (let y = 30; y < 220; y += 30) ctx.fillRect(14, y, 1, 2);
        }
        ctx.fillStyle = window.color;
        if (window.rodX !== null) ctx.fillRect(window.rodX - 10, window.rodY - 10, 20, 20);
    }
    paint();
    setInterval(paint, 33);
    navigator.mediaDevices.enumerateDevices = async () => [
        { kind: 'videoinput', deviceId: 'cam-1', label: '合成俯拍摄像头' },
        { kind: 'videoinput', deviceId: 'cam-2', label: '备用桌面机位' }
    ];
    navigator.mediaDevices.getUserMedia = async options => {
        if (options.audio !== false) throw Error('unexpected audio');
        window.feed = canvas.captureStream(30);
        return window.feed;
    };
}"""


def verify_camera(browser, screenshots):
    with create_server(0, QuietHandler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            check_camera(browser, screenshots, f'http://127.0.0.1:{server.server_port}')
            check_v1_migration(browser, f'http://127.0.0.1:{server.server_port}')
        finally:
            server.shutdown()


def check_v1_migration(browser, base):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""localStorage.setItem('borrow_umbrella_calibration_v1', JSON.stringify({
        x: 190, y: 20, w: 100, h: 80, flipX: false, flipY: false,
        hue: 190, tolerance: 22, saturation: 48, value: 35, area: 75,
        offerMs: 450, withdrawMs: 250, margin: 7
    }));""")
    page.goto(base + '/tabletop.html?debug=1', wait_until='networkidle')
    expect(page.locator('#hue')).to_have_value('190')
    expect(page.locator('#area')).to_have_value('75')
    expect(page.locator('#offerMs')).to_have_value('450')
    migrated = page.evaluate('calibration.config')
    assert migrated['x'] == 190 and migrated['y'] == 20
    assert migrated['guideEnabled'] is True and migrated['guideY'] >= 118
    assert not errors, errors
    page.close()


def check_camera(browser, screenshots, base):
    page = browser.new_page(viewport={'width': 1366, 'height': 820}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + '/tabletop.html?debug=1', wait_until='networkidle')
    metrics = page.locator('#metrics')
    camera = page.locator('#camera')
    reset = page.locator('#reset')

    def scene(name):
        expect(page.locator('#stage')).to_have_attribute('data-scene', name)

    def branch(name):
        expect(page.locator('#stage')).to_have_attribute('data-branch', name)

    def move(x, y, zone):
        page.evaluate('([x, y]) => { window.rodX = x; window.rodY = y; }', [x, y])
        expect(metrics).to_contain_text(zone)

    def count(event, n):
        expect(page.locator('#log li').filter(has_text=event)).to_have_count(n)

    # Verify SVG injected, view tabs, state ribbon & shortcuts work cleanly.
    expect(page.locator('.scene-art')).to_be_visible()
    expect(page.locator('.site-header')).to_be_visible()
    expect(page.locator('.project-facts .project-fact')).to_have_count(4)
    expect(page.locator('.state-ribbon li[data-state="WAIT"]')).to_have_class('is-active')
    if screenshots:
        page.screenshot(path=screenshots / 'tabletop-hero.png')

    # Keyboard shortcut V toggles pano <-> closeup; M toggles sound.
    page.keyboard.press('v')
    expect(page.locator('#stage')).to_have_attribute('data-view', 'closeup')
    page.keyboard.press('v')
    expect(page.locator('#stage')).to_have_attribute('data-view', 'pano')
    page.keyboard.press('m')
    expect(page.locator('[data-sound-toggle]')).to_have_attribute('aria-pressed', 'true')
    page.keyboard.press('m')
    expect(page.locator('[data-sound-toggle]')).to_have_attribute('aria-pressed', 'false')

    # Switch to LinkYuan drafting-grid umbrella close-up, drag to offer & drag back to withdraw!
    page.click('[data-view-tab="closeup"]')
    expect(page.locator('#stage')).to_have_attribute('data-view', 'closeup')
    expect(page.locator('#closeup-stage')).to_be_visible()
    # Ensure local ink-wash paintings & close-up webp assets are wired offline.
    imgs_ok = page.evaluate("""() => {
        const bg = document.querySelector('.stage-pano image');
        const imgs = [...document.querySelectorAll('#closeup-stage image')];
        return bg?.getAttribute('href') === 'assets/ink-landscape-rain.webp'
            && imgs.length === 4 && imgs.every(el => el.getAttribute('href').startsWith('assets/'));
    }""")
    assert imgs_ok
    page.wait_for_timeout(150)
    if screenshots:
        page.locator('.theatre').screenshot(path=screenshots / 'tabletop-closeup-idle.png')
    hbox = page.locator('#closeup-handle').bounding_box()
    page.mouse.move(hbox['x'] + hbox['width'] / 2, hbox['y'] + hbox['height'] / 2)
    page.mouse.down()
    page.mouse.move(hbox['x'] + hbox['width'] / 2 + 160, hbox['y'] + hbox['height'] / 2, steps=6)
    page.mouse.up()
    expect(page.locator('#stage')).to_have_attribute('data-scene', 'HOLD')
    expect(page.locator('#stage')).to_have_attribute('data-branch', 'umbrella')
    expect(page.locator('.state-ribbon li[data-state="HOLD"]')).to_have_class('is-active')
    page.wait_for_timeout(150)
    if screenshots:
        page.locator('.theatre').screenshot(path=screenshots / 'tabletop-closeup-hold.png')
    page.click('#reset')
    page.click('[data-view-tab="pano"]')
    expect(page.locator('#stage')).to_have_attribute('data-view', 'pano')

    sound_btn = page.locator('[data-sound-toggle]')
    sound_btn.click()
    expect(sound_btn).to_have_attribute('aria-pressed', 'true')
    sound_btn.click()
    expect(sound_btn).to_have_attribute('aria-pressed', 'false')

    # Denied permission path + manual fallback buttons (both offer and guide).
    page.evaluate("""() => navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException('denied', 'NotAllowedError');
    }""")
    camera.click()
    expect(page.locator('#signal')).to_contain_text('未获授权')
    page.locator('#offer').click()
    scene('TAKE')
    branch('umbrella')
    page.locator('#withdraw').click()
    scene('WALK')
    reset.click()

    page.locator('#guide').click()
    scene('TAKE')
    branch('guide')
    page.locator('#withdraw').click()
    scene('WALK')
    reset.click()

    # Live synthetic camera feed with speckles.
    page.evaluate(CAMERA)
    camera.click()
    expect(metrics).to_contain_text('ARMED')
    expect(page.locator('[data-wizard="camera"]')).to_have_class('done')
    expect(page.locator('[data-wizard="armed"]')).to_have_class('done')
    expect(page.locator('#cameraSelect option')).to_have_count(3)
    expect(page.locator('#plate-status')).to_have_attribute('data-live', 'true')
    if screenshots:
        page.evaluate('scrollTo(0, 0)')
        page.screenshot(path=screenshots / 'tabletop-debug.png', full_page=True)

    # Denoising test: with rod hidden, 3x3 opening eliminates all 1-2px speckles.
    move(None, 120, 'occluded')
    expect(metrics).to_contain_text('0 px')
    page.uncheck('#denoise')
    expect(metrics).not_to_contain_text('最大色块 0 px')
    page.check('#denoise')
    move(48, 120, 'outside')
    expect(metrics).to_contain_text('ARMED')

    # Quick sweep & edge wobble rejection across both offer and guide boxes.
    move(238, 66, 'offer')
    page.wait_for_timeout(150)
    move(48, 120, 'outside')
    for x in [182, 188, 181]:
        move(x, 66, 'edge')
        page.wait_for_timeout(200)
    move(238, 174, 'guide')
    page.wait_for_timeout(150)
    move(48, 120, 'outside')
    scene('WAIT')
    count('OFFER @', 2)  # Close-up drag + manual fallback.
    count('GUIDE @', 1)

    # Full camera OFFER (borrow umbrella) round with edge wobble + occlusion safety.
    move(238, 66, 'offer')
    scene('TAKE')
    branch('umbrella')
    scene('HOLD')
    if screenshots:
        page.locator('#stage').screenshot(path=screenshots / 'stage-umbrella-hold.png')
    move(184, 66, 'edge')
    page.wait_for_timeout(300)
    move(None, 120, 'occluded')
    page.wait_for_timeout(2200)
    scene('HOLD')
    move(48, 120, 'outside')
    scene('WALK')
    if screenshots:
        page.wait_for_timeout(120)
        page.locator('#stage').screenshot(path=screenshots / 'stage-umbrella-walk.png')
    scene('END')
    count('OFFER @', 3)
    count('WITHDRAW @', 3)
    count('timeout', 0)

    # Full camera GUIDE (pointing the way) round!
    reset.click()
    expect(metrics).to_contain_text('ARMED')
    move(238, 174, 'guide')
    scene('TAKE')
    branch('guide')
    scene('HOLD')
    if screenshots:
        page.locator('#stage').screenshot(path=screenshots / 'stage-guide-hold.png')
    move(48, 120, 'outside')
    scene('WALK')
    if screenshots:
        page.wait_for_timeout(120)
        page.locator('#stage').screenshot(path=screenshots / 'stage-guide-walk.png')
    scene('END')
    count('GUIDE @', 2)
    count('离场原因 withdraw', 4)
    expect(page.locator('[data-round-stats]')).to_contain_text('已演 2 轮 · 借伞 1 · 指路 1')

    # Early withdraw during TAKE in GUIDE branch.
    reset.click()
    expect(metrics).to_contain_text('ARMED')
    page.evaluate("""() => {
        const observer = new MutationObserver(() => {
            if (stage.dataset.scene === 'TAKE') {
                window.rodX = 48;
                window.rodY = 120;
                observer.disconnect();
            }
        });
        observer.observe(stage, { attributes: true });
        window.rodX = 238;
        window.rodY = 174;
    }""")
    scene('WALK')
    branch('guide')
    scene('END')
    count('GUIDE @', 3)
    entries = page.locator('#log li').all_text_contents()

    def latest(text):
        return next(i for i, entry in enumerate(entries) if text in entry)

    assert latest('状态 WALK') < latest('状态 HOLD') < latest('WITHDRAW @') < latest('状态 TAKE')

    # Reset clear-lock must guard BOTH offerBox and guideBox!
    for tx, ty, expected_branch in [(238, 66, 'umbrella'), (238, 174, 'guide')]:
        reset.click()
        expect(metrics).to_contain_text('WAIT_CLEAR')
        move(tx, ty, 'offer' if expected_branch == 'umbrella' else 'guide')
        page.wait_for_timeout(750)
        scene('WAIT')
        move(48, 120, 'outside')
        expect(metrics).to_contain_text('ARMED')
        move(tx, ty, 'offer' if expected_branch == 'umbrella' else 'guide')
        scene('HOLD')
        branch(expected_branch)

    # Preset color, click-pick cyan, drag offer box, drag guide box, suggest area, flipX/flipY persistence.
    page.evaluate("window.rodX = 238; window.rodY = 66; window.color = '#00eeff'")
    expect(metrics).to_contain_text('occluded')
    page.click('[data-preset="cyan"]')
    expect(metrics).to_contain_text('offer')
    page.click('#suggestArea')
    assert int(page.input_value('#area')) >= 12

    preview = page.locator('#preview')
    preview.scroll_into_view_if_needed()
    box = preview.bounding_box()

    def point(x, y):
        return box['x'] + x * box['width'] / 320, box['y'] + y * box['height'] / 240

    page.click('[data-tool="pick"]')
    page.mouse.click(*point(238, 66))
    expect(page.locator('[data-wizard="color"]')).to_have_class('done')

    page.click('[data-tool="offer"]')
    page.mouse.move(*point(80, 30))
    page.mouse.down()
    page.mouse.move(*point(160, 105), steps=4)
    page.mouse.up()
    expect(metrics).to_contain_text('outside')

    page.click('[data-tool="guide"]')
    page.mouse.move(*point(80, 130))
    page.mouse.down()
    page.mouse.move(*point(160, 210), steps=4)
    page.mouse.up()
    expect(page.locator('[data-wizard="box"]')).to_have_class('done')

    page.check('#flipX')
    page.check('#flipY')
    page.uncheck('#guideEnabled')
    assert page.locator('[data-tool="guide"]').is_disabled()
    page.check('#guideEnabled')
    expect(page.locator('[data-tool="guide"]')).to_be_enabled()

    # Acceptance marker + CSV/JSON export payload verification.
    page.fill('#markNote', '测试强反光')
    page.click('[data-mark="快掠"]')
    expect(page.locator('#recordBody')).to_contain_text('测试强反光')
    csv_out = page.evaluate("window.shadowRecords.exportRecords('csv').content")
    json_out = page.evaluate("window.shadowRecords.exportRecords('json').content")
    assert '测试强反光' in csv_out and '摄像头' in csv_out
    parsed = json.loads(json_out)
    assert parsed['stats']['umbrella'] >= 1 and parsed['stats']['guide'] >= 1

    # Exhibition fullscreen mode toggle.
    page.click('[data-exhibition-toggle]')
    expect(page.locator('body')).to_have_class('exhibition')
    if screenshots:
        page.screenshot(path=screenshots / 'tabletop-exhibition.png')
    page.keyboard.press('Escape')
    expect(page.locator('body')).not_to_have_class('exhibition')

    # Camera stop & persistence across reload.
    camera.click()
    assert page.evaluate("feed.getVideoTracks()[0].readyState === 'ended'")
    page.reload(wait_until='networkidle')
    expect(page.locator('#flipX')).to_be_checked()
    expect(page.locator('#flipY')).to_be_checked()
    assert 170 < int(page.input_value('#hue')) < 200
    assert 156 <= page.evaluate('calibration.config.x') <= 164
    assert 156 <= page.evaluate('calibration.config.guideX') <= 164
    page.click('#defaults')
    expect(page.locator('#hue')).to_have_value('0')
    expect(page.locator('#flipX')).not_to_be_checked()

    # Mobile responsive check (390x844).
    page.set_viewport_size({'width': 390, 'height': 844})
    expect(page.locator('#setup')).to_be_visible()
    page.click('#setup')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    if screenshots:
        page.screenshot(path=screenshots / 'tabletop-mobile.png', full_page=True)

    # Dual-branch printable guide check.
    page.set_viewport_size({'width': 1280, 'height': 800})
    page.goto(base + '/guide.html', wait_until='networkidle')
    expect(page.locator('.mat')).to_contain_text('递伞区')
    expect(page.locator('.mat')).to_contain_text('指路区')
    if screenshots:
        page.screenshot(path=screenshots / 'guide-dual.png', full_page=True)
    page.click('#toggleMode')
    expect(page.locator('.target.guide')).to_be_hidden()
    if screenshots:
        page.screenshot(path=screenshots / 'guide-classic.png', full_page=True)
    page.click('#toggleMode')
    expect(page.locator('.target.guide')).to_be_visible()

    assert not errors, errors
    page.close()
