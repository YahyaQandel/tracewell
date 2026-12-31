// @ts-check
/**
 * Layout measurements for any screen. Returns numbers only; tests make the assertions.
 * @param {import('@playwright/test').Page} page
 */
export function measureScroll(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return {
      horizontalOverflow: root.scrollWidth > root.clientWidth,
      verticalOverflow: root.scrollHeight > root.clientHeight,
    };
  });
}
