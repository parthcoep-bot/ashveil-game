extends Node
## Persistent local save manager (user://aetheria_save.json) + runtime progression state.

const SAVE_PATH := "user://aetheria_save.json"

var player_name: String = "Kaelen"
var selected_hero: String = "kaelen"
var current_realm: String = "verdant_reach"
var unlocked_realms: Array[String] = ["verdant_reach"]
var defeated_bosses: Dictionary = {}
var relics: Array[Dictionary] = []
var shards: int = 4
var flasks: int = 3
var forge_level: int = 0
var ui_text_scale: float = 1.0
var touch_controls_enabled: bool = false

func _ready() -> void:
	touch_controls_enabled = OS.has_feature("mobile") or OS.has_feature("android") or OS.has_feature("ios")
	load_game()

func save_game() -> void:
	var payload := {
		"player_name": player_name,
		"selected_hero": selected_hero,
		"current_realm": current_realm,
		"unlocked_realms": unlocked_realms,
		"defeated_bosses": defeated_bosses,
		"relics": relics,
		"shards": shards,
		"flasks": flasks,
		"forge_level": forge_level,
		"ui_text_scale": ui_text_scale
	}
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(payload, "\t"))

func load_game() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if not f:
		return
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	if typeof(parsed) != TYPE_DICTIONARY:
		return
	player_name = parsed.get("player_name", player_name)
	selected_hero = parsed.get("selected_hero", selected_hero)
	current_realm = parsed.get("current_realm", current_realm)
	unlocked_realms.clear()
	for r in parsed.get("unlocked_realms", ["verdant_reach"]):
		unlocked_realms.append(str(r))
	defeated_bosses = parsed.get("defeated_bosses", {})
	relics.clear()
	for rel in parsed.get("relics", []):
		relics.append(rel)
	shards = int(parsed.get("shards", 4))
	flasks = int(parsed.get("flasks", 3))
	forge_level = int(parsed.get("forge_level", 0))
	ui_text_scale = float(parsed.get("ui_text_scale", 1.0))

func unlock_realm(realm_id: String) -> void:
	if not unlocked_realms.has(realm_id):
		unlocked_realms.append(realm_id)
	save_game()
