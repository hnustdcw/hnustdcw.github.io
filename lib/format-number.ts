const integerFormat = new Intl.NumberFormat("zh-CN");
const tenThousandFormat = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1 });

export function formatNumber(value: number) {
  return value >= 10000 ? `${tenThousandFormat.format(value / 10000)}w` : integerFormat.format(value);
}
