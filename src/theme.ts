// 跟隨系統；<html data-theme="light|dark"> 存在時以它為準（設定面板會寫入）
export function followTheme() {
  const root = document.documentElement;
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const forced = root.dataset.theme;
    root.classList.toggle("dark", forced ? forced === "dark" : mq.matches);
  };
  apply();
  mq.addEventListener("change", apply);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}
