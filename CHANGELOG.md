# Changelog

## v2.0.0-beta.3 · 2026-12-30

### What's new / 新增

- The world map now has a button in the web header. The phone overlay keeps its simplified shape.
- 网页顶栏新增世界地图按钮，手机触控界面保持简化不变。
- Background music starts and stops from the speaker button in World settings.
- 背景音乐改在场景设置中以扬声器按钮开关。
- World settings are organized into Weather, Time, Places, Preferences and Discoveries sections with headings and dividers.
- 场景设置按天气、时间、地点、偏好设置和发现分组，配有标题与分隔线。

### Fixes / 修复

- Portrait screens lift the base above the touch keys and tighten the frame so the family and the buttons no longer crowd the bottom of the stage. Very short screens keep the house clear of the header.
- 竖屏抬高地面基准线并略微拉近画面，家人与按键不再挤在屏幕底部，矮屏小屋避开顶栏。
- The resting family sways, scans the river and swings its arms through the night instead of standing posed.
- 夜間歇息的旅人會搖曳、遠望並擺動手臂，不再一動不動。
- The car shortcut and Reduce motion buttons are retired. Reduced motion follows the system preference. The touch menu button now matches the other round buttons, and the D-pad and Jump turn more transparent.
- 移除车旁快捷按钮与减少动态按钮，动态效果跟随系统偏好；触控菜单按钮与其他圆形按钮同尺寸，方向键和跳跃键更加通透。



### What's new / 新增

- Simplified phone and tablet play to the D-pad and a labeled Jump button. Tap travelers and objects directly. Open the world map from settings. Removed the traveler switch, extra actions and fullscreen button.
- 手机和平板只保留方向键和跳跃键。直接轻点旅人或物件即可互动，世界地图可从设置打开。移除了旅人切换、额外动作和全屏按钮。

### Fixes / 修复

- Prevent double-tap zoom while playing and in settings. Keep simultaneous movement and jumping.
- 抑制游玩和设置界面中的双击缩放，保留边移动边跳跃的多点触控。

## v2.0.0-beta.1 · 2026-12-30

### What's new / 新增

- Hudson now runs on a fixed-step engine with shared keyboard and touch controls. The bird remains the player. Select a traveler to trigger their original action. Hudson is the only playable map.
- 哈德逊河畔采用固定步长模拟，支持键盘和多点触控。小鸟仍是玩家操控的角色，可切换旅人触发各自的动作。本次仅开放河畔地图。
- Try landscape fullscreen, the world map and offline return visits after the first successful cache install. The settings menu shows the release and build. Touch controls can be set to Auto, On or Off.
- 新增横屏全屏、世界地图和首次缓存完成后的离线游玩。设置中可查看版本和构建信息，也可选择自动、开启或关闭触控按键。
- The new content definitions and tests cover lazy maps, portals, routes, characters, skills, items and holidays. Travel examples stay in tests and documentation.
- 新增地图、传送门、交通路线、角色、技能、物品和节日的数据定义与测试。跨地图示例仅用于测试和文档。

### Fixes / 修复

- Restored the eleven discoveries and lantern finale inside settings. Corrected phone drive-button overlap and cleared held inputs on cancellation and focus loss.
- 在设置中恢复十一处探索记录与放天灯奖励。修复手机上驾驶按钮遮挡车辆的问题，触控取消或窗口失焦时自动松开按键。
- Save format 1 imports legacy discovery IDs and weather units. Unknown IDs survive migration. Progress stays on this device.
- 本地存档格式 1 兼容原有探索记录和天气单位，并保留暂时无法识别的编号。进度仅保存在本机。
