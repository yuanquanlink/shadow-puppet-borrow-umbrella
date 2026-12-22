"""Browser checks for the local demo. Run with Python and Playwright installed."""

from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys

from playwright.sync_api import Error, expect, sync_playwright


ROOT = Path(__file__).resolve().parent


def scene(page, value):
    expect(page.locator("#stage")).to_have_attribute("data-scene", value)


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
        page.screenshot(path=screenshots / "borrow-umbrella-desktop.png", full_page=True)

    rod = page.get_by_role("slider", name="模拟纸杆")
    rod.focus()
    page.keyboard.press("End")
    page.clock.run_for(499)
    scene(page, "WAIT")
    set_rod(page, 74)
    page.clock.run_for(500)
    scene(page, "WAIT")

    page.keyboard.press("End")
    page.clock.run_for(500)
    scene(page, "TAKE")
    page.clock.run_for(600)
    scene(page, "HOLD")
    if screenshots:
        page.screenshot(path=screenshots / "borrow-umbrella-hold.png", full_page=True)
    page.clock.run_for(2500)
    scene(page, "HOLD")
    page.get_by_role("button", name="收回纸杆").click()
    page.clock.run_for(200)
    scene(page, "WALK")
    page.clock.run_for(1900)
    scene(page, "END")
    expect(page.locator("#log li").filter(has_text="OFFER @")).to_have_count(1)
    expect(page.locator("#log li").filter(has_text="离场原因 withdraw")).to_have_count(1)

    restart = page.get_by_role("button", name="重来")
    restart.click()
    expect(rod).to_have_value("8")
    page.get_by_role("button", name="推入纸杆").click()
    page.clock.run_for(210)
    restart.click()
    page.clock.run_for(1000)
    scene(page, "WAIT")
    page.get_by_role("button", name="推入纸杆").click()
    page.clock.run_for(500)
    scene(page, "TAKE")
    page.get_by_role("button", name="收回纸杆").click()
    page.clock.run_for(200)
    scene(page, "TAKE")
    page.clock.run_for(550)
    scene(page, "WALK")
    restart.click()
    page.clock.run_for(2300)
    scene(page, "WAIT")

    track = rod.bounding_box()
    start = track["x"] + 24 + (track["width"] - 48) * 0.08
    center = track["y"] + track["height"] / 2
    page.mouse.move(start, center)
    page.mouse.down()
    page.mouse.move(track["x"] + track["width"] - 28, center, steps=8)
    page.mouse.up()
    page.clock.run_for(1100)
    scene(page, "HOLD")
    assert not errors, errors
    page.close()


def verify_mobile(browser, screenshots):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page.goto((ROOT / "demo.html").as_uri())
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    if screenshots:
        page.screenshot(path=screenshots / "borrow-umbrella-mobile.png", full_page=True)
    page.get_by_role("button", name="推入纸杆").tap()
    scene(page, "HOLD")
    page.get_by_role("button", name="收回纸杆").tap()
    scene(page, "WALK")
    page.close()


def verify_original(browser):
    page = browser.new_page(reduced_motion="reduce")
    freeze_clock(page)
    page.goto((ROOT / "index.html").as_uri() + "?debug=1")
    page.get_by_role("button", name="模拟递伞").click()
    page.clock.run_for(600)
    scene(page, "HOLD")
    page.clock.run_for(2000)
    scene(page, "WALK")
    expect(page.locator("#log li").filter(has_text="离场原因 timeout")).to_have_count(1)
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
            verify_original(browser)
        finally:
            browser.close()
    print("Passed: simulated rod flow, touch controls, reset, and original preview.")
