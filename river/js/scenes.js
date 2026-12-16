/* 可编辑的场景表。运行时从两个索引引用资源，不把源工程带进加载队列。 */
(function (g) {
  'use strict';
  const visuals = g.StreamVisualIndex, audio = g.StreamAudioIndex || {};
  const seasons = {
    spring: {name:'春', months:[3,4,5], weather:'雨后初晴', base:'spring'},
    summer: {name:'夏', months:[6,7,8], weather:'晴湿微风', base:'day'},
    autumn: {name:'秋', months:[9,10,11], weather:'晴干', base:'autumn'},
    winter: {name:'冬', months:[12,1,2], weather:'晴冷积雪', base:'winter'}
  };
  // 时段名称的边界、校样位置和实际混光窗口分开管理。所有时间均为本地钟。
  const phases = [
    ['00:00','deep','深夜'], ['04:30','dawn','黎明'], ['06:00','morning','清晨'],
    ['09:00','day','日间'], ['16:30','dusk','黄昏'], ['20:00','night','夜晚'], ['23:00','deep','深夜']
  ];
  // 光照已印在照片里。太阳和月亮角度为 09 的艺术设定，不能用作当地天文数据。
  const proofs = {
    morning:{at:'06:30',name:'清晨',title:'林间晨露',light:'太阳',azimuth:72,elevation:9,birds:1,wind:.55},
    day:    {at:'12:30',name:'日间',title:'日间繁盛',light:'太阳',azimuth:183,elevation:69,birds:.45,wind:1},
    dusk:   {at:'18:30',name:'黄昏',title:'黄昏归静',light:'太阳',azimuth:286,elevation:6,birds:.35,wind:.65},
    night:  {at:'21:30',name:'夜晚',title:'夜晚静谧',light:'月亮',azimuth:124,elevation:36,birds:0,wind:.35}
  };
  const route = [
    ['00:00','night'],['04:30','night'],[proofs.morning.at,'morning'],
    [proofs.day.at,'day'],['15:00','day'],[proofs.dusk.at,'dusk'],
    [proofs.night.at,'night'],['24:00','night']
  ];
  const settings = {
    calendar:{region:'温带',hemisphere:'north', seasons, // 月份在各季中单独指定
      // 可选提供器均为同步纯函数，输入本地 Date。默认不请求位置、不访问网络。
      resolveSeason:null, solarTerm:null, seasonalProgress:null, sunRoute:null, weather:null},
    phases, proofs, route, demoSeconds:96, refreshSeconds:20,
    levels:{master:.72,stream:.8,falls:.8,wind:.8,plants:.8,animals:.8,drops:.8},
    tracks:{master:'总音量',stream:'溪水',falls:'瀑布',wind:'风声',plants:'枝叶',animals:'鸟鸣',drops:'水滴'},
    resources:{images:visuals.images,videos:visuals.videos,audio},
    scenes:{}
  };
  for (const [season,s] of Object.entries(seasons)) {
    const variants = settings.scenes[season] = {};
    for (const [key,proof] of Object.entries(proofs)) {
      const supported = season === 'summer';
      const image = supported ? key : s.base;
      const video=visuals.videos[image] || null;
      const videoEnabled=video?.enabled===true;
      variants[key] = {
        season, dates:{months:s.months}, slot:key, at:proof.at, image,
        staticFallback:visuals.images[image].fallback, video,
        videoEnabled, lighting:supported ? proof : null, registered:supported,
        visualStatus:supported ? '已确认校样' : '昼夜待补 · 本季基准',
        soundStatus:key === 'morning' ? '清晨分轨重组' : '时段调度 · 独立混音待补',
        soundBank:season, stems:audio[season]?.tracks || {}, volume:1, weather:s.weather,
        // 单场景的分声部倍率。0 关闭，1 保留原相对电平；另与用户偏好相乘。
        gains:{stream:1,falls:1,wind:1,plants:1,animals:1,drops:1},
        loading:{image:'current-pair',audio:'gesture',video:videoEnabled?'on-demand':'still'}
      };
    }
  }
  g.StreamConfig = settings;
})(globalThis);
