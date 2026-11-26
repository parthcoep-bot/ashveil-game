extends Node
## Autoload singleton loading all heroes, bosses, NPCs, palettes, and realms from JSON.

const DATA_PATH := "res://data/aetheria_godot4_data.json"

var raw_data: Dictionary = {}
var heroes: Dictionary = {}
var hero_order: Array[String] = []
var npcs: Array = []
var side_villains: Array = []
var realm_wardens: Dictionary = {}
var palette: Dictionary = {}

const ELEMENT_COLORS := {
	"astral": Color("#38bdf8"),
	"gale": Color("#10b981"),
	"pyre": Color("#ea580c"),
	"terra": Color("#d97706"),
	"tide": Color("#06b6d4"),
	"volt": Color("#a3e635")
}

const REALMS := {
	"verdant_reach": { "name": "Verdant Reach", "lvl": "LVL 1-15", "base": Color("#192219"), "stone_a": Color("#232e22"), "stone_b": Color("#161f16"), "accent": Color("#cfa95e"), "ambient": Color(0.28, 0.30, 0.28, 1.0), "boss_id": "boss_sylvanus" },
	"whispering_canopy": { "name": "Whispering Canopy", "lvl": "LVL 16-30", "base": Color("#141321"), "stone_a": Color("#1d1a2e"), "stone_b": Color("#100f1b"), "accent": Color("#a78bfa"), "ambient": Color(0.24, 0.20, 0.32, 1.0), "boss_id": "boss_oberon" },
	"cinderfall_wastes": { "name": "Cinderfall Wastes", "lvl": "LVL 31-45", "base": Color("#1f120e"), "stone_a": Color("#2b1913"), "stone_b": Color("#160c09"), "accent": Color("#ea580c"), "ambient": Color(0.32, 0.20, 0.18, 1.0), "boss_id": "boss_ignis_valkyrie" },
	"sunken_sanctum": { "name": "Sunken Sanctum", "lvl": "LVL 46-60", "base": Color("#101d24"), "stone_a": Color("#172933"), "stone_b": Color("#0c161c"), "accent": Color("#67a5ad"), "ambient": Color(0.18, 0.26, 0.32, 1.0), "boss_id": "boss_charybdis" },
	"frostpeak_citadel": { "name": "Frostpeak Citadel", "lvl": "LVL 61-75", "base": Color("#161f29"), "stone_a": Color("#202d3b"), "stone_b": Color("#111821"), "accent": Color("#cbd5e1"), "ambient": Color(0.24, 0.28, 0.35, 1.0), "boss_id": "boss_fenrir_zero" },
	"clockwork_gearhart": { "name": "Clockwork Gearhart", "lvl": "LVL 76-90", "base": Color("#211a12"), "stone_a": Color("#2e2418"), "stone_b": Color("#18120c"), "accent": Color("#f2d99d"), "ambient": Color(0.30, 0.26, 0.20, 1.0), "boss_id": "boss_chronos_prime" },
	"aether_spire": { "name": "The Aether Spire", "lvl": "LVL 91-100", "base": Color("#18131d"), "stone_a": Color("#241c2b"), "stone_b": Color("#110d14"), "accent": Color("#fff3cf"), "ambient": Color(0.26, 0.22, 0.30, 1.0), "boss_id": "boss_aurelia" }
}
const REALM_ORDER := ["verdant_reach", "whispering_canopy", "cinderfall_wastes", "sunken_sanctum", "frostpeak_citadel", "clockwork_gearhart", "aether_spire"]

func _ready() -> void:
	_load_json()

func _load_json() -> void:
	if not FileAccess.file_exists(DATA_PATH):
		push_error("Missing data file: " + DATA_PATH)
		return
	var file := FileAccess.open(DATA_PATH, FileAccess.READ)
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("Invalid JSON in " + DATA_PATH)
		return
	raw_data = parsed
	palette = raw_data.get("typography_and_palette", {}).get("colors", {})
	for h in raw_data.get("heroes", []):
		var hid: String = h["id"]
		heroes[hid] = h
		hero_order.append(hid)
	var n_v: Dictionary = raw_data.get("npcs_and_villains", {})
	npcs = n_v.get("npcs", [])
	side_villains = n_v.get("side_villains", [])
	for b in n_v.get("realm_wardens", []):
		realm_wardens[b["realm"]] = b

func get_hero(hero_id: String) -> Dictionary:
	return heroes.get(hero_id, heroes.get("kaelen", {}))

func get_boss_for_realm(realm_id: String) -> Dictionary:
	return realm_wardens.get(realm_id, realm_wardens.get("verdant_reach", {}))
