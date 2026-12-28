/* 老师详解：在这里填写老师资料、服务价格和联系方式。
 * 留空的项目不会显示。修改后重新发布网站、或在 App 工程里执行 npx cap sync 即可生效。 */
window.QM_CONFIG = {
  teacher: {
    name: '嗣遠博士', // 老师称呼，例如 "陈老师"。留空则显示 "奇门老师"
    title: '资深奇门遁甲大师', // 一句话头衔（请填写真实信息）
    intro: '协助许多政商人士做关键决策，获得市场高度肯定。嗣遠博士会结合你的盘面、实际处境和最关心的问题，给出细致的分析和可执行的对策。', // 简介
    avatar: 'icons/teacher.jpg' // 头像图片路径，例如 "icons/teacher.jpg"；留空则显示 "师" 字
  },
  // 服务项目：price 为显示用文字，可写任意币种
  services: [
    { id: 'text', name: '文字详解', desc: '针对一件事，老师根据你的盘面写一份详细解读，含对策与择时建议', price: 'RM 168' },
    { id: 'call30', name: '语音详解 · 30 分钟', desc: '一对一语音通话，围绕这件事深入分析，可以随时追问', price: 'RM 488' },
    { id: 'deep60', name: '深度咨询 · 60 分钟', desc: '多件事一起梳理，含近期整体运势与重要日子的择时', price: 'RM 1,288' }
  ],
  pricesAreSample: false, // 价格是示例时为 true，页面会标注“示例价格”
  priceNote: '价格以老师确认为准。',
  contact: {
    whatsapp: '60109348657', // 国际格式纯数字，例如 6591234567（新加坡）或 60123456789（马来西亚）
    wechat: '',        // 老师微信号
    email: ''          // 邮箱
  },
  siteUrl: 'https://zhiming-qimen.semua-a.workers.dev/', // 公开网址：咨询单里的盘面链接会指向这里
  payNote: '老师确认时间后再付款，付款方式由老师告知。'
};
