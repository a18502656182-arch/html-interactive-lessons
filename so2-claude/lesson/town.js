/* 八张化验台在小镇里的位置（厘米，y 向上），数据由烘焙脚本给出 */
export const ST = Object.fromEntries(Object.entries(ECO.st).map(([k, [x, y, h]]) => [k, [x * 100, h * 100, -y * 100]]));
