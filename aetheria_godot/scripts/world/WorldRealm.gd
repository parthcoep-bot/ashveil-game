extends Node2D
class_name WorldRealm
## Walled 2.5D Blasphemous x Swordigo Realm with Y-Sorting, LightOccluder2D, Gates, Levers, and MultiplayerSpawner.

const REALM_W := 7200.0
const REALM_H := 1800.0
const SPAWN_POS := Vector2(420.0, 900.0)

var player_scene := preload("res://scenes/entities/Player.tscn")
var enemy_scene := preload("res://scenes/entities/EnemyBase.tscn")
var boss_scene := preload("res://scenes/entities/BossWarden.tscn")

var realm_id: String = "verdant_reach"
var walls_data: Array[Dictionary] = []
var gates_data: Array[Dictionary] = []
var interactables: Array[Dictionary] = []
var roads: Array = []

var _wall_nodes: Dictionary = {}
var _gate_nodes: Dictionary = {}
var _boss_node: BossWarden = null

@onready var canvas_mod: CanvasModulate = $CanvasModulate
@onready var entities_root: Node2D = $Entities
@onready var walls_root: Node2D = $Walls
@onready var lights_root: Node2D = $LanternLights
@onready var hud: CanvasLayer = $HUD
@onready var dialogue_box: CanvasLayer = $DialogueBox

func _ready() -> void:
	entities_root.y_sort_enabled = true
	realm_id = SaveManager.current_realm
	_build_realm(realm_id)
	_spawn_players()

func get_spawn_pos() -> Vector2:
	return SPAWN_POS

func load_realm(new_realm_id: String) -> void:
	realm_id = new_realm_id
	SaveManager.current_realm = realm_id
	SaveManager.unlock_realm(realm_id)
	for c in walls_root.get_children():
		c.queue_free()
	for c in lights_root.get_children():
		c.queue_free()
	for c in entities_root.get_children():
		if not (c is PlayerEntity):
			c.queue_free()
	_wall_nodes.clear()
	_gate_nodes.clear()
	_build_realm(realm_id)
	for p in get_tree().get_nodes_in_group("players"):
		p.global_position = SPAWN_POS
	queue_redraw()

func _build_realm(rid: String) -> void:
	var pal: Dictionary = GameData.REALMS.get(rid, GameData.REALMS["verdant_reach"])
	canvas_mod.color = pal["ambient"]
	var idx := GameData.REALM_ORDER.find(rid)
	var prev_id: String = GameData.REALM_ORDER[idx - 1] if idx > 0 else ""
	var next_id: String = GameData.REALM_ORDER[idx + 1] if idx >= 0 and idx + 1 < GameData.REALM_ORDER.size() else ""

	roads = [
		{ "w": 165.0, "pts": PackedVector2Array([Vector2(240, 900), Vector2(3100, 900), Vector2(3600, 620), Vector2(4500, 620), Vector2(5200, 900), Vector2(6400, 900)]) },
		{ "w": 135.0, "pts": PackedVector2Array([Vector2(1120, 900), Vector2(1120, 380)]) },
		{ "w": 120.0, "pts": PackedVector2Array([Vector2(3100, 900), Vector2(3100, 1460), Vector2(4350, 1460)]) }
	]

	walls_data = [
		{ "id": "w_n", "rect": Rect2(0, 0, 7200, 140), "breakable": false, "hp": 99 },
		{ "id": "w_s", "rect": Rect2(0, 1660, 7200, 140), "breakable": false, "hp": 99 },
		{ "id": "w_w", "rect": Rect2(0, 140, 140, 1520), "breakable": false, "hp": 99 },
		{ "id": "w_e", "rect": Rect2(7060, 140, 140, 1520), "breakable": false, "hp": 99 },
		{ "id": "w_d1", "rect": Rect2(2240, 140, 130, 610), "breakable": false, "hp": 99 },
		{ "id": "w_d2", "rect": Rect2(2240, 1050, 130, 610), "breakable": false, "hp": 99 },
		{ "id": "w_mid", "rect": Rect2(3480, 920, 640, 330), "breakable": false, "hp": 99 },
		{ "id": "w_b1", "rect": Rect2(5040, 140, 130, 610), "breakable": false, "hp": 99 },
		{ "id": "w_b2", "rect": Rect2(5040, 1050, 130, 610), "breakable": false, "hp": 99 },
		{ "id": "w_sec1", "rect": Rect2(640, 1330, 180, 90), "breakable": true, "hp": 3 },
		{ "id": "w_sec2", "rect": Rect2(4120, 1330, 110, 240), "breakable": true, "hp": 3 }
	]
	for w in walls_data:
		_create_wall_body(w)

	gates_data = [
		{ "id": "gate_east", "rect": Rect2(2240, 750, 130, 300), "open": rid != "verdant_reach" },
		{ "id": "gate_boss", "rect": Rect2(5040, 750, 130, 300), "open": false }
	]
	for g in gates_data:
		_create_gate_body(g)

	interactables = [
		{ "id": "shrine_1", "type": "shrine", "pos": Vector2(1120, 360), "label": "Rest at Aether Shrine" },
		{ "id": "npc_veyra", "type": "npc", "pos": Vector2(960, 780), "name": "Elder Veyra", "label": "Speak to Elder Veyra" },
		{ "id": "npc_kael", "type": "forge", "pos": Vector2(1320, 780), "name": "Forge-Master Kael", "label": "Temper Weapon (3 Shards)" },
		{ "id": "chest_sec", "type": "chest", "pos": Vector2(730, 1520), "opened": false, "label": "Open Hidden Relic Chest" },
		{ "id": "lever_1", "type": "lever", "pos": Vector2(4360, 1460), "pulled": false, "unlocks": "gate_boss", "label": "Pull Portcullis Lever" }
	]
	if not prev_id.is_empty():
		interactables.append({ "id": "p_prev", "type": "portal", "pos": Vector2(230, 900), "to_realm": prev_id, "requires_boss": false, "label": "Return to " + GameData.REALMS[prev_id]["name"] })
	if not next_id.is_empty():
		interactables.append({ "id": "p_next", "type": "portal", "pos": Vector2(6900, 900), "to_realm": next_id, "requires_boss": true, "label": "Enter " + GameData.REALMS[next_id]["name"] })

	_spawn_lanterns()
	_spawn_enemies(idx)
	queue_redraw()

func _create_wall_body(w: Dictionary) -> void:
	var r: Rect2 = w["rect"]
	var sb := StaticBody2D.new()
	sb.collision_layer = 1
	sb.position = r.position + r.size * 0.5
	var cs := CollisionShape2D.new()
	var rect_shape := RectangleShape2D.new()
	rect_shape.size = r.size
	cs.shape = rect_shape
	sb.add_child(cs)

	var occ := LightOccluder2D.new()
	var poly := OccluderPolygon2D.new()
	var hs := r.size * 0.5
	poly.polygon = PackedVector2Array([-hs, Vector2(hs.x, -hs.y), hs, Vector2(-hs.x, hs.y)])
	occ.occluder = poly
	sb.add_child(occ)

	walls_root.add_child(sb)
	_wall_nodes[w["id"]] = sb

func _create_gate_body(g: Dictionary) -> void:
	var r: Rect2 = g["rect"]
	var sb := StaticBody2D.new()
	sb.collision_layer = 1
	sb.position = r.position + r.size * 0.5
	var cs := CollisionShape2D.new()
	var rect_shape := RectangleShape2D.new()
	rect_shape.size = r.size
	cs.shape = rect_shape
	cs.disabled = g["open"]
	sb.add_child(cs)
	walls_root.add_child(sb)
	_gate_nodes[g["id"]] = sb

func _spawn_lanterns() -> void:
	var tex := GradientTexture2D.new()
	var grad := Gradient.new()
	grad.colors = PackedColorArray([Color(1.0, 0.85, 0.55, 1.0), Color(0, 0, 0, 0)])
	tex.gradient = grad
	tex.fill = GradientTexture2D.FILL_RADIAL
	tex.fill_from = Vector2(0.5, 0.5)
	tex.fill_to = Vector2(0.5, 0.0)
	tex.width = 256
	tex.height = 256
	for rd in roads:
		var pts: PackedVector2Array = rd["pts"]
		for i in range(pts.size() - 1):
			var p1 := pts[i]
			var p2 := pts[i + 1]
			var steps := maxi(1, int(p1.distance_to(p2) / 420.0))
			for s in range(1, steps):
				var lp := p1.lerp(p2, float(s) / float(steps)) - Vector2(0, rd["w"] * 0.6)
				var pl := PointLight2D.new()
				pl.position = lp
				pl.texture = tex
				pl.energy = 0.9
				pl.texture_scale = 1.4
				lights_root.add_child(pl)

func _spawn_enemies(realm_idx: int) -> void:
	var mob_hp := 130.0 + realm_idx * 85.0
	var mob_atk := 16.0 + realm_idx * 6.0
	var spawns := [
		{ "name": "Pilgrim Wolf", "pos": Vector2(2880, 880), "hp": mob_hp, "poise": 60.0, "atk": mob_atk, "spd": 148.0 },
		{ "name": "Ruins Knight", "pos": Vector2(3860, 620), "hp": mob_hp * 1.4, "poise": 100.0, "atk": mob_atk + 5.0, "spd": 118.0 },
		{ "name": "Crimson Raider", "pos": Vector2(3650, 1460), "hp": mob_hp * 1.2, "poise": 80.0, "atk": mob_atk + 4.0, "spd": 140.0 },
		{ "name": "Sanctum Sentinel", "pos": Vector2(4700, 780), "hp": mob_hp * 1.3, "poise": 90.0, "atk": mob_atk + 4.0, "spd": 126.0 }
	]
	for sp in spawns:
		var e: EnemyBase = enemy_scene.instantiate()
		e.enemy_name = sp["name"]
		e.max_hp = sp["hp"]
		e.max_poise = sp["poise"]
		e.atk = sp["atk"]
		e.move_speed = sp["spd"]
		e.position = sp["pos"]
		entities_root.add_child(e)

	_boss_node = boss_scene.instantiate()
	_boss_node.realm_id = realm_id
	_boss_node.position = Vector2(6280, 900)
	_boss_node._world_ref = self
	_boss_node.boss_defeated.connect(_on_boss_defeated)
	entities_root.add_child(_boss_node)

func _on_boss_defeated(_boss_id: String) -> void:
	var idx := GameData.REALM_ORDER.find(realm_id)
	if idx >= 0 and idx + 1 < GameData.REALM_ORDER.size():
		SaveManager.unlock_realm(GameData.REALM_ORDER[idx + 1])
	if hud and hud.has_method("show_toast"):
		hud.show_toast("Realm Warden vanquished! Next Realm unsealed.")

func _spawn_players() -> void:
	var i := 0
	var taken_heroes: Array[String] = []
	for pid in NetworkManager.roster:
		var info: Dictionary = NetworkManager.roster[pid]
		var p: PlayerEntity = player_scene.instantiate()
		p.name = "Player_" + str(pid)
		p.peer_id = int(pid)
		p.display_name = str(info["name"])
		p.hero_id = str(info["hero_id"])
		p.is_ai = bool(info.get("is_ai", false))
		p._world_ref = self
		p.position = SPAWN_POS + Vector2((i % 3) * 44, floorf(i / 3.0) * 44)
		taken_heroes.append(p.hero_id)
		entities_root.add_child(p)
		i += 1

	if NetworkManager.ai_fellowship_enabled and (NetworkManager.mode == NetworkManager.Mode.SOLO or multiplayer.is_server()):
		for hid in GameData.hero_order:
			if not taken_heroes.has(hid):
				var h_data := GameData.get_hero(hid)
				var ai_p: PlayerEntity = player_scene.instantiate()
				ai_p.name = "AI_" + hid
				ai_p.peer_id = 9000 + i
				ai_p.display_name = str(h_data["name"])
				ai_p.hero_id = hid
				ai_p.is_ai = true
				ai_p._world_ref = self
				ai_p.position = SPAWN_POS + Vector2((i % 3) * 44, floorf(i / 3.0) * 44)
				entities_root.add_child(ai_p)
				i += 1

func spawn_projectile(pos: Vector2, vel: Vector2, dmg: float, el: String, life: float, owner_node: Node, from_enemy: bool) -> void:
	var pr := ProjectileEntity.new()
	pr.position = pos
	pr.velocity = vel
	pr.damage = dmg
	pr.element = el
	pr.life = life
	pr.owner_node = owner_node
	pr.from_enemy = from_enemy
	pr._world_ref = self
	entities_root.add_child(pr)

func damage_breakable_walls_near(pos: Vector2, rad: float) -> void:
	var changed := false
	for w in walls_data:
		if not w["breakable"] or w["hp"] <= 0:
			continue
		var r: Rect2 = w["rect"]
		var closest := pos.clamp(r.position, r.end)
		if pos.distance_to(closest) <= rad:
			w["hp"] -= 1
			VoiceManager.play_sfx("gate")
			changed = true
			if w["hp"] <= 0 and _wall_nodes.has(w["id"]):
				_wall_nodes[w["id"]].queue_free()
				_wall_nodes.erase(w["id"])
				if hud and hud.has_method("show_toast"):
					hud.show_toast("Cracked masonry shattered!")
	if changed:
		queue_redraw()

func interact_near(p: PlayerEntity) -> void:
	for it in interactables:
		if p.global_position.distance_to(it["pos"]) > 95.0:
			continue
		match it["type"]:
			"shrine":
				p.hp = p.max_hp
				p.mp = p.max_mp
				SaveManager.flasks = maxi(SaveManager.flasks, 3)
				VoiceManager.play_sfx("shrine")
				if hud: hud.show_toast("Rested at Aether Shrine. HP, Aether, and Flasks restored.")
			"npc":
				if dialogue_box and dialogue_box.has_method("open_dialogue"):
					dialogue_box.open_dialogue("Elder Veyra", "Darkness clings to the Sanctum beyond the eastern wall. Shatter cracked masonry to uncover hidden Relics, and strike the Portcullis Lever in the southern ruins.")
			"forge":
				if SaveManager.shards < 3:
					if hud: hud.show_toast("Forge-Master Kael: Bring 3 Aether Shards to temper (+15% ATK).")
				else:
					SaveManager.shards -= 3
					SaveManager.forge_level += 1
					SaveManager.save_game()
					VoiceManager.play_sfx("parry")
					if hud: hud.show_toast("Weapon tempered to +" + str(SaveManager.forge_level))
			"chest":
				if not it["opened"]:
					it["opened"] = true
					SaveManager.relics.append({ "name": GameData.REALMS[realm_id]["name"] + " Relic", "desc": "+12% ATK" })
					SaveManager.save_game()
					VoiceManager.play_sfx("shrine")
					if hud: hud.show_toast("Relic recovered!")
					queue_redraw()
			"lever":
				if not it["pulled"]:
					it["pulled"] = true
					for g in gates_data:
						if g["id"] == it["unlocks"]:
							g["open"] = true
							if _gate_nodes.has(g["id"]):
								_gate_nodes[g["id"]].get_node("CollisionShape2D").set_deferred("disabled", true)
					VoiceManager.play_sfx("gate")
					if hud: hud.show_toast("Iron chains groan. The Sanctum Portcullis has risen!")
					queue_redraw()
			"portal":
				if it.get("requires_boss", false) and _boss_node and not _boss_node.dead:
					if hud: hud.show_toast("Vanquish the Realm Warden before entering the Portal.")
				else:
					load_realm(it["to_realm"])
		return

func _draw() -> void:
	var pal: Dictionary = GameData.REALMS.get(realm_id, GameData.REALMS["verdant_reach"])
	draw_rect(Rect2(0, 0, REALM_W, REALM_H), pal["base"])
	# Cobblestone grid
	for y in range(0, int(REALM_H), 128):
		draw_line(Vector2(0, y), Vector2(REALM_W, y), Color(0, 0, 0, 0.18), 2.0)
	for x in range(0, int(REALM_W), 128):
		draw_line(Vector2(x, 0), Vector2(x, REALM_H), Color(0, 0, 0, 0.18), 2.0)
	# Roads
	for rd in roads:
		var pts: PackedVector2Array = rd["pts"]
		draw_polyline(pts, Color("#14100d"), rd["w"] + 16.0, true)
		draw_polyline(pts, Color("#3d352d"), rd["w"], true)
	# 2.5D Walls
	for w in walls_data:
		if w["breakable"] and w["hp"] <= 0:
			continue
		var r: Rect2 = w["rect"]
		draw_rect(Rect2(r.position + Vector2(8, 10), r.size), Color(0, 0, 0, 0.45))
		draw_rect(r, Color("#36271d") if w["breakable"] else Color("#1f1b18"))
		draw_rect(Rect2(r.position - Vector2(0, 22), r.size), Color("#543c2c") if w["breakable"] else Color("#3a332c"))
		draw_rect(Rect2(r.position - Vector2(0, 22), r.size), Color("#080605"), false, 2.0)
	# Closed Gates
	for g in gates_data:
		if g["open"]:
			continue
		var gr: Rect2 = g["rect"]
		draw_rect(gr, Color("#14110f"))
		draw_rect(gr, Color("#cfa95e"), false, 3.0)
	# Interactables
	for it in interactables:
		var pos: Vector2 = it["pos"]
		match it["type"]:
			"shrine":
				draw_rect(Rect2(pos - Vector2(16, 34), Vector2(32, 36)), Color("#2d251e"))
				draw_circle(pos - Vector2(0, 44), 7.0, Color("#fff3cf"))
			"npc", "forge":
				draw_rect(Rect2(pos - Vector2(11, 28), Vector2(22, 30)), Color("#6b2814") if it["type"] == "forge" else Color("#2d1c3d"))
				draw_rect(Rect2(pos - Vector2(6, 40), Vector2(12, 12)), Color("#e8d5c4"))
				draw_string(ThemeDB.fallback_font, pos - Vector2(50, 48), it["name"], HORIZONTAL_ALIGNMENT_CENTER, 100, 13, Color("#f2d99d"))
			"chest":
				draw_rect(Rect2(pos - Vector2(18, 12), Vector2(36, 22)), Color("#26201b") if it["opened"] else Color("#7d5324"))
				draw_rect(Rect2(pos - Vector2(18, 12), Vector2(36, 22)), Color("#f2d99d"), false, 2.0)
			"lever":
				draw_rect(Rect2(pos - Vector2(10, 6), Vector2(20, 12)), Color("#3d332a"))
				draw_line(pos, pos + Vector2(16 if it["pulled"] else -16, -24), Color("#4ade80") if it["pulled"] else Color("#ea580c"), 4.0)
			"portal":
				draw_arc(pos - Vector2(0, 16), 28.0, 0.0, TAU, 24, Color("#f2d99d"), 3.5)
