/**
 * 静电判级规则（唯一真源）—— 与 esd-desktop-2.0 的 src/esd-rules.js 同构（去掉风机联动部分）。
 * 主进程按本模块 + 用户配置阈值判级后随帧下发，主界面 / 悬浮球 / CSV 只读结果，不再各自判级。
 */
'use strict';

// 出厂默认阈值：500 / 1000 / 1500 V（用户可在报警设置中修改，修改后主进程传入实际阈值）
const THRESHOLDS = Object.freeze({
  level1: 500,
  level2: 1000,
  level3: 1500
});

const LEVEL_NAMES = Object.freeze(['正常', '一级报警', '二级报警', '三级报警']);
const LEVEL_COLORS = Object.freeze(['#00d9ff', '#ffd23f', '#ff9f40', '#ff6273']);

/**
 * 按静电压（kV）判定报警等级。
 * 规则：|V| = |valueKV * 1000|；>t3 → 3 红 / >t2 → 2 橙 / >t1 → 1 黄 / else → 0 蓝。
 * @param {number} valueKV 静电压，单位 kV
 * @param {object} levels 可选阈值 {level1,level2,level3}；不传则用默认 THRESHOLDS。
 *                        报警设置面板改阈值后，主进程把配置阈值传进来，判级随之变化。
 * @returns {{absVolt:number, level:number, levelName:string, color:string}}
 */
function gradeByVoltage(valueKV, levels) {
  const kv = Number(valueKV);
  const safeKV = Number.isFinite(kv) ? kv : 0;
  const absVolt = Math.abs(safeKV * 1000);
  const t1 = levels && Number.isFinite(levels.level1) ? levels.level1 : THRESHOLDS.level1;
  const t2 = levels && Number.isFinite(levels.level2) ? levels.level2 : THRESHOLDS.level2;
  const t3 = levels && Number.isFinite(levels.level3) ? levels.level3 : THRESHOLDS.level3;
  let level = 0;
  if (absVolt > t3) level = 3;
  else if (absVolt > t2) level = 2;
  else if (absVolt > t1) level = 1;
  return {
    absVolt: absVolt,
    level: level,
    levelName: LEVEL_NAMES[level],
    color: LEVEL_COLORS[level]
  };
}

module.exports = {
  gradeByVoltage: gradeByVoltage,
  THRESHOLDS: THRESHOLDS,
  LEVEL_NAMES: LEVEL_NAMES,
  LEVEL_COLORS: LEVEL_COLORS
};
