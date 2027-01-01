/* 新年主题的日期判断：每年元旦（1 月 1 日）和除夕自动启用，按访客本地时间。
   - 除夕是农历腊月最后一天，公历日期每年不同，下面列出 2025–2060 年的日期；以后年份查日历后按 "年-月-日" 补进去即可。
   - 预览：地址加 ?season=newyear（元旦样式）或 ?season=eve（除夕样式）；?season=off 关闭。
   - 这个脚本在 <head> 里同步加载，在首次绘制前给 <html> 加上 data-season，避免主题闪动。 */
(function () {
  var EVE = [
    '2025-01-28', '2026-02-16', '2027-02-05', '2028-01-25', '2029-02-12',
    '2030-02-02', '2031-01-22', '2032-02-10', '2033-01-30', '2034-02-18',
    '2035-02-07', '2036-01-27', '2037-02-14', '2038-02-03', '2039-01-23',
    '2040-02-11', '2041-01-31', '2042-01-21', '2043-02-09', '2044-01-29',
    '2045-02-16', '2046-02-05', '2047-01-25', '2048-02-13', '2049-02-01',
    '2050-01-22', '2051-02-10', '2052-01-31', '2053-02-18', '2054-02-07',
    '2055-01-27', '2056-02-14', '2057-02-03', '2058-01-23', '2059-02-11',
    '2060-02-01'
  ];

  var param = /[?&]season=([a-z]+)/.exec(window.location.search);
  param = param ? param[1] : '';
  var mode = '';
  if (param === 'newyear') {
    mode = 'day';
  } else if (param === 'eve') {
    mode = 'eve';
  } else if (!param) {
    var now = new Date();
    if (now.getMonth() === 0 && now.getDate() === 1) {
      mode = 'day';
    } else {
      var m = now.getMonth() + 1;
      var d = now.getDate();
      var key = now.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d;
      if (EVE.indexOf(key) !== -1) mode = 'eve';
    }
  }
  if (mode) {
    document.documentElement.setAttribute('data-season', 'newyear');
    document.documentElement.setAttribute('data-season-mode', mode);
  }
})();
