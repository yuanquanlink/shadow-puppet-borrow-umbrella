"""Browser checks for the local demo. Run with Python and Playwright installed."""

from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys

from playwright.sync_api import Error, expect, sync_playwright
from test_camera import verify_camera


ROOT = Path(__file__).resolve().parent


def scene(page, value):
    expect(page.locator("#stage")).to_have_attribute("data-scene", value)


def branch(page, value):
    expect(page.locator("#stage")).to_have_attribute("data-branch", value)


def set_rod(page, value):
    page.locator("#rod").evaluate(
        """(rod, value) => {
            rod.value = value;
            rod.dispatchEvent(new Event('input', { bubbles: true }));
        }""",
        value,
    )


def freeze_clock(page):
    start = datetime(2026, 12, 14, tzinfo=timezone.utc)
    page.clock.install(time=start)
    page.clock.pause_at(start + timedelta(minutes=1))


def verify_demo(browser, screenshots):
    page = browser.new_page(viewport={"width": 1440, "height": 950}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    freeze_clock(page)
    page.goto((ROOT / "demo.html").as_uri() + "?debug=1")
    scene(page, "WAIT")
    if screenshots:
        page.screenshot(path=screenshots / "demo-desktop.png", full_page=True)

    rod = page.get_by_role("slider", name="模拟纸杆")
    rod.focus()
    page.keyboard.press("End")
    page.clock.run_for(499)
    scene(page, "WAIT")
    set_rod(page, 74)
    page.clock.run_for(500)
    scene(page, "WAIT")

    # Offer umbrella round via slider.
    page.keyboard.press("End")
    page.clock.run_for(500)
    scene(page, "TAKE")
    branch(page, "umbrella")
    page.clock.run_for(600)
    scene(page, "HOLD")
    if screenshots:
        page.screenshot(path=screenshots / "demo-hold-umbrella.png", full_page=True)
    page.clock.run_for(2500)
    scene(page, "HOLD")
    page.get_by_role("button", name="收回纸杆").click()
    page.clock.run_for(200)
    scene(page, "WALK")
    page.clock.run_for(1900)
    scene(page, "END")
    expect(page.locator("#stage-epilogue")).to_be_visible()
    expect(page.locator("#epilogue-seal")).to_contain_text("借伞 · 落幕")
    expect(page.locator("#epilogue-alt")).to_contain_text("指路")
    if screenshots:
        page.locator("#stage").screenshot(path=screenshots / "stage-epilogue-umbrella.png")
    expect(page.locator("#log li").filter(has_text="OFFER @")).to_have_count(1)
    expect(page.locator("#log li").filter(has_text="离场原因 withdraw")).to_have_count(1)

    # Switch straight to the other branch from the curtain epilogue!
    page.locator("#epilogue-alt").click()
    scene(page, "WAIT")
    expect(page.locator("#zone-label")).to_have_text("指路区")
    expect(rod).to_have_value("8")
    page.get_by_role("button", name="推入指路区").click()
    page.clock.run_for(250)
    expect(page.locator(".stage-progress-label")).to_contain_text("指路")
    page.clock.run_for(250)
    scene(page, "TAKE")
    branch(page, "guide")
    page.get_by_role("button", name="收回纸杆").click()
    page.clock.run_for(200)
    scene(page, "TAKE")
    page.clock.run_for(550)
    scene(page, "WALK")
    branch(page, "guide")
    if screenshots:
        page.screenshot(path=screenshots / "demo-walk-guide.png", full_page=True)
    page.clock.run_for(1900)
    scene(page, "END")
    expect(page.locator("#epilogue-seal")).to_contain_text("指路 · 落幕")
    expect(page.locator("#epilogue-alt")).to_contain_text("借伞")
    if screenshots:
        page.locator("#stage").screenshot(path=screenshots / "stage-epilogue-guide.png")
    expect(page.locator("#log li").filter(has_text="GUIDE @")).to_have_count(1)

    # Replay via epilogue button & verify slider in guide target mode.
    restart = page.get_by_role("button", name="重来")
    page.locator("#epilogue-replay").click()
    scene(page, "WAIT")
    page.locator('.branch-switch button[data-target="guide"]').click()
    expect(page.locator("#zone-label")).to_have_text("指路区")
    track = rod.bounding_box()
    start = track["x"] + 24 + (track["width"] - 48) * 0.08
    center = track["y"] + track["height"] / 2
    page.mouse.move(start, center)
    page.mouse.down()
    page.mouse.move(track["x"] + track["width"] - 28, center, steps=8)
    page.mouse.up()
    page.clock.run_for(1100)
    scene(page, "HOLD")
    branch(page, "guide")
    assert not errors, errors
    page.close()


def verify_mobile(browser, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page.goto((ROOT / "demo.html").as_uri())
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    if screenshots:
        page.screenshot(path=screenshots / "demo-mobile.png", full_page=True)
    page.get_by_role("button", name="推入指路区").tap()
    scene(page, "HOLD")
    branch(page, "guide")
    page.get_by_role("button", name="收回纸杆").tap()
    scene(page, "WALK")
    page.close()


def verify_original(browser, screenshots=None):
    page = browser.new_page(viewport={"width": 1366, "height": 820}, reduced_motion="reduce")
    freeze_clock(page)
    page.goto((ROOT / "index.html").as_uri() + "?debug=1")
    if screenshots:
        page.screenshot(path=screenshots / "index-desktop.png")
    page.get_by_role("button", name="模拟递伞").click()
    page.clock.run_for(600)
    scene(page, "HOLD")
    branch(page, "umbrella")
    expect(page.locator('.state-ribbon li[data-state="HOLD"]')).to_have_class("is-active")
    page.clock.run_for(2000)
    scene(page, "WALK")
    expect(page.locator("#log li").filter(has_text="离场原因 timeout")).to_have_count(1)
    page.get_by_role("button", name="重来").click()
    page.get_by_role("button", name="模拟指路").click()
    page.clock.run_for(600)
    scene(page, "HOLD")
    branch(page, "guide")
    page.get_by_role("button", name="模拟收杆").click()
    scene(page, "WALK")
    expect(page.locator("#log li").filter(has_text="离场原因 withdraw")).to_have_count(1)
    page.close()


if __name__ == "__main__":
    screenshots = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    with sync_playwright() as playwright:
        try:
            browser = playwright.chromium.launch()
        except Error:
            browser = playwright.chromium.launch(channel="msedge")
        try:
            verify_demo(browser, screenshots)
            verify_mobile(browser, screenshots)
            verify_original(browser, screenshots)
            verify_camera(browser, screenshots)
        finally:
            browser.close()
    print("Passed: dual-branch demo, touch, button timeout, denoising, migration, camera flow, calibration wizard, records export, exhibition mode and guide print view.")
