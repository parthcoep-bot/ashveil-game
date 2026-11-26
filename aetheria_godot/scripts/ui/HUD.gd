extends CanvasLayer
## In-game Gothic HUD with Player Bars, Boss Sanctum Bar, Live Minimap, Settings Text-Scale Slider, and Mobile Touch Overlay.

@onready var hp_bar: ProgressBar = $TopLeft/Panel/VBox/HpBar
@onready var mp_bar: ProgressBar = $TopLeft/Panel/VBox/MpBar
@onready var hero_lbl: Label = $TopLeft/Panel/VBox/HeroLbl
@onready var info_lbl: Label = $TopLeft/Panel/VBox/InfoLbl
@onready var boss_panel: PanelContainer = $TopCenter/BossPanel
@onready var boss_name_lbl: Label = $TopCenter/BossPanel/VBox/BossName
@onready var boss_hp_bar: ProgressBar = $TopCenter/BossPanel/VBox/BossHpBar
@onready var boss_vine_bar: ProgressBar = $TopCenter/BossPanel/VBox/BossVineBar
@onready var toast_lbl: Label = $BottomCenter/ToastLbl
@onready var settings_panel: PanelContainer = $SettingsModal
@onready var text_scale_slider: HSlider = $SettingsModal/VBox/ScaleSlider
@onready var touch_overlay: Control = $TouchOverlay

var _toast_timer: float = 0.0

func _ready() -> void:
	settings_panel.visible = false
	touch_overlay.visible = SaveManager.touch_controls_enabled
	text_scale_slider.value = SaveManager.ui_text_scale

func _process(delta: float) -> void:
	if Input.is_action_just_pressed("pause_settings"):
		settings_panel.visible = not settings_panel.visible
	if _toast_timer > 0.0:
		_toast_timer -= delta
		if _toast_timer <= 0.0:
			toast_lbl.visible = false

	var local_p := _get_local_player()
	if local_p:
		hero_lbl.text = "%s (%s)" % [local_p.display_name, GameData.get_hero(local_p.hero_id)["name"]]
		hp_bar.max_value = local_p.max_hp
		hp_bar.value = local_p.hp
		mp_bar.max_value = local_p.max_mp
		mp_bar.value = local_p.mp
		info_lbl.text = "Core: %s | Shards: %d | Flasks: %d | Integrity: %d/6" % [
			local_p.active_core.to_upper(), SaveManager.shards, SaveManager.flasks, local_p.soul_integrity
		]

		var boss := _get_sanctum_boss(local_p)
		boss_panel.visible = boss != null
		if boss:
			boss_name_lbl.text = boss.boss_name
			boss_hp_bar.max_value = boss.max_hp
			boss_hp_bar.value = boss.hp
			boss_vine_bar.visible = boss.max_vine_armor > 0.0 and boss.vine_armor > 0.0
			boss_vine_bar.max_value = maxf(1.0, boss.max_vine_armor)
			boss_vine_bar.value = boss.vine_armor

func show_toast(msg: String) -> void:
	toast_lbl.text = msg
	toast_lbl.visible = true
	_toast_timer = 3.4

func _get_local_player() -> PlayerEntity:
	for p in get_tree().get_nodes_in_group("players"):
		if p.is_local_player():
			return p
	return null

func _get_sanctum_boss(local_p: PlayerEntity) -> BossWarden:
	if local_p.global_position.x < 5160.0:
		return null
	for b in get_tree().get_nodes_in_group("bosses"):
		if not b.dead:
			return b
	return null

func _on_scale_changed(val: float) -> void:
	SaveManager.ui_text_scale = val
	SaveManager.save_game()
	get_tree().root.content_scale_factor = val

func _on_touch_toggled(pressed: bool) -> void:
	SaveManager.touch_controls_enabled = pressed
	touch_overlay.visible = pressed

func _on_leave_pressed() -> void:
	NetworkManager.disconnect_network()
	get_tree().change_scene_to_file("res://scenes/ui/Lobby.tscn")

func _on_touch_act(act: String) -> void:
	var p := _get_local_player()
	if p:
		p.trigger_action(act)
