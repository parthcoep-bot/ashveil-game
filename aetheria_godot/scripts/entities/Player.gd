extends CharacterBody2D
class_name PlayerEntity
## Articulated 2D/2.5D Hero with Blasphemous Parry/Riposte, Soul Fracture, AI Fellowship, and ENet Sync.

signal stats_changed()

@export var peer_id: int = 1
@export var hero_id: String = "kaelen"
@export var display_name: String = "Kaelen"
@export var is_ai: bool = false

var max_hp: float = 195.0
var hp: float = 195.0
var max_mp: float = 120.0
var mp: float = 120.0
var stamina: float = 100.0
var atk: float = 34.0
var move_speed: float = 270.0
var attack_range: float = 100.0
var active_core: String = "astral"
var soul_integrity: int = 6

var aim_angle: float = 0.0
var anim_time: float = 0.0
var swing_anim: float = 0.0
var mounted: bool = false
var downed: bool = false
var bleed_timer: float = 0.0
var dead: bool = false
var respawn_timer: float = 0.0

var parry_timer: float = 0.0
var riposte_timer: float = 0.0
var dash_timer: float = 0.0
var invuln_timer: float = 0.0
var shield_hp: float = 0.0
var shadow_crit: bool = false
var mecha_timer: float = 0.0

var cd_atk: float = 0.0
var cd_parry: float = 0.0
var cd_dodge: float = 0.0
var cd_skill: float = 0.0
var cd_ult: float = 0.0
var cd_drone: float = 0.0

var touch_move: Vector2 = Vector2.ZERO
var _sprite_tex: Texture2D = null
var _world_ref: Node = null

@onready var cam: Camera2D = $Camera2D
@onready var light: PointLight2D = $TorchLight

func _ready() -> void:
	z_index = 2
	_apply_hero_data()
	if is_local_player():
		cam.enabled = true
		cam.make_current()
	else:
		cam.enabled = false
		if light:
			light.energy = 0.45

func is_local_player() -> bool:
	if is_ai:
		return false
	if NetworkManager.mode == NetworkManager.Mode.SOLO:
		return peer_id == 1
	return peer_id == multiplayer.get_unique_id()

func _apply_hero_data() -> void:
	var h := GameData.get_hero(hero_id)
	var st: Dictionary = h.get("stats", {})
	max_hp = float(st.get("hp", 195))
	hp = max_hp
	max_mp = float(st.get("mp", 120))
	mp = max_mp
	atk = float(st.get("atk", 34))
	move_speed = float(st.get("speed", 270))
	attack_range = float(st.get("range", 100))
	active_core = str(h.get("element", "astral"))
	var sheet_path: String = h.get("character_design_2d", {}).get("sprite_sheet", "")
	if not sheet_path.is_empty() and ResourceLoader.exists(sheet_path):
		_sprite_tex = load(sheet_path)

func _physics_process(delta: float) -> void:
	_tick_timers(delta)
	if dead:
		if is_local_player() or is_ai:
			respawn_timer -= delta
			if respawn_timer <= 0.0:
				dead = false
				hp = max_hp
				invuln_timer = 2.0
				if _world_ref and _world_ref.has_method("get_spawn_pos"):
					global_position = _world_ref.get_spawn_pos()
				stats_changed.emit()
		queue_redraw()
		return

	if downed:
		if is_local_player() or multiplayer.is_server():
			bleed_timer -= delta
			if bleed_timer <= 0.0:
				downed = false
				dead = true
				hp = 0.0
				respawn_timer = 3.5
				if soul_integrity > 1:
					soul_integrity -= 1
					_recalc_max_hp()
				stats_changed.emit()
		queue_redraw()
		return

	mp = minf(max_mp, mp + 11.0 * delta)
	stamina = minf(100.0, stamina + 30.0 * delta)

	if hero_id == "tinker" and cd_drone <= 0.0 and (is_local_player() or (is_ai and multiplayer.is_server())):
		var target := _find_nearest_enemy(340.0)
		if target:
			cd_drone = 1.15
			var a := global_position.angle_to_point(target.global_position)
			_spawn_projectile(global_position, Vector2.RIGHT.rotated(a) * 460.0, atk * 0.55, "volt", 0.72)

	if is_local_player():
		_handle_local_input(delta)
	elif is_ai and (NetworkManager.mode == NetworkManager.Mode.SOLO or multiplayer.is_server()):
		_handle_ai_fellowship(delta)

	move_and_slide()
	queue_redraw()

func _tick_timers(delta: float) -> void:
	cd_atk = maxf(0.0, cd_atk - delta)
	cd_parry = maxf(0.0, cd_parry - delta)
	cd_dodge = maxf(0.0, cd_dodge - delta)
	cd_skill = maxf(0.0, cd_skill - delta)
	cd_ult = maxf(0.0, cd_ult - delta)
	cd_drone = maxf(0.0, cd_drone - delta)
	parry_timer = maxf(0.0, parry_timer - delta)
	riposte_timer = maxf(0.0, riposte_timer - delta)
	invuln_timer = maxf(0.0, invuln_timer - delta)
	swing_anim = maxf(0.0, swing_anim - delta)
	mecha_timer = maxf(0.0, mecha_timer - delta)
	if dash_timer > 0.0:
		dash_timer = maxf(0.0, dash_timer - delta)

func _handle_local_input(delta: float) -> void:
	if get_tree().paused:
		velocity = Vector2.ZERO
		return
	var dir := Vector2(
		Input.get_axis("move_left", "move_right"),
		Input.get_axis("move_up", "move_down")
	)
	if touch_move.length() > 0.08:
		dir = touch_move
	if dir.length() > 1.0:
		dir = dir.normalized()

	if dash_timer <= 0.0:
		var spd := move_speed * (2.05 if mounted else 1.0)
		velocity = dir * spd
		if dir.length() > 0.05:
			anim_time += delta * 11.0
	else:
		anim_time += delta * 16.0

	var mouse_world := get_global_mouse_position()
	if touch_move.length() > 0.1:
		aim_angle = touch_move.angle()
	else:
		aim_angle = global_position.angle_to_point(mouse_world)

	if Input.is_action_pressed("attack"):
		trigger_action("attack")
	if Input.is_action_just_pressed("parry"):
		trigger_action("parry")
	if Input.is_action_just_pressed("dodge"):
		trigger_action("dodge")
	if Input.is_action_just_pressed("skill"):
		trigger_action("skill")
	if Input.is_action_just_pressed("ultimate"):
		trigger_action("ultimate")
	if Input.is_action_just_pressed("interact_or_execute"):
		trigger_action("interact")
	if Input.is_action_just_pressed("swap_core"):
		trigger_action("swap_core")
	if Input.is_action_just_pressed("heal_flask"):
		trigger_action("heal")
	if Input.is_action_just_pressed("summon_mount"):
		trigger_action("mount")

func _handle_ai_fellowship(delta: float) -> void:
	var leader := _find_human_leader()
	var nearest := _find_nearest_enemy(440.0)
	if nearest:
		var d := global_position.distance_to(nearest.global_position)
		aim_angle = global_position.angle_to_point(nearest.global_position)
		if d > attack_range * 0.78:
			velocity = Vector2.RIGHT.rotated(aim_angle) * move_speed * 0.9
			anim_time += delta * 9.0
		else:
			velocity = Vector2.ZERO
		if d < attack_range + 30.0:
			trigger_action("attack")
			if cd_skill <= 0.0 and mp >= 22.0:
				trigger_action("skill")
	elif leader and global_position.distance_to(leader.global_position) > 110.0:
		aim_angle = global_position.angle_to_point(leader.global_position)
		velocity = Vector2.RIGHT.rotated(aim_angle) * move_speed * 1.05
		anim_time += delta * 9.0
	else:
		velocity = Vector2.ZERO

func trigger_action(act: String) -> void:
	if dead or downed:
		return
	if NetworkManager.mode == NetworkManager.Mode.CLIENT and is_local_player():
		_rpc_request_action.rpc_id(1, act, aim_angle)
	else:
		_execute_action(act, aim_angle)

@rpc("any_peer", "reliable")
func _rpc_request_action(act: String, angle: float) -> void:
	if multiplayer.is_server():
		_execute_action(act, angle)

func _execute_action(act: String, angle: float) -> void:
	aim_angle = angle
	match act:
		"swap_core":
			var cores := ["astral", "gale", "pyre", "terra", "tide", "volt"]
			var idx := (cores.find(active_core) + 1) % cores.size()
			active_core = cores[idx]
			stats_changed.emit()
		"mount":
			mounted = not mounted
		"heal":
			if SaveManager.flasks <= 0:
				return
			SaveManager.flasks -= 1
			hp = minf(max_hp, hp + max_hp * 0.55)
			VoiceManager.play_sfx("shrine")
			stats_changed.emit()
		"parry":
			if cd_parry > 0.0:
				return
			mounted = false
			parry_timer = 0.24
			cd_parry = 0.7
		"dodge":
			if cd_dodge > 0.0 or stamina < 18.0:
				return
			mounted = false
			stamina -= 18.0
			cd_dodge = 0.8
			dash_timer = 0.18
			invuln_timer = 0.34
			velocity = Vector2.RIGHT.rotated(angle) * 640.0
			if hero_id == "nyx":
				shadow_crit = true
			VoiceManager.play_sfx("dodge")
		"attack":
			if cd_atk > 0.0:
				return
			mounted = false
			cd_atk = 0.30
			swing_anim = 0.22
			VoiceManager.play_hero_voice(hero_id, "attack", global_position)
			if attack_range < 160.0:
				_melee_sweep(angle, attack_range, atk, 24.0)
			else:
				_spawn_projectile(global_position + Vector2.RIGHT.rotated(angle) * 20.0, Vector2.RIGHT.rotated(angle) * 500.0, atk, active_core, attack_range / 500.0)
		"skill":
			if cd_skill > 0.0 or mp < 22.0:
				return
			mounted = false
			cd_skill = 4.2
			mp -= 22.0
			VoiceManager.play_hero_voice(hero_id, "skill", global_position)
			if hero_id == "sylphie":
				for off in [-0.2, 0.0, 0.2]:
					_spawn_projectile(global_position, Vector2.RIGHT.rotated(angle + off) * 560.0, atk * 1.35, "gale", 0.78)
			elif hero_id == "bram":
				shield_hp += 85.0
				_aoe_strike(185.0, atk * 1.8, "terra", 75.0)
			elif hero_id == "tinker":
				hp = minf(max_hp, hp + max_hp * 0.35)
				_spawn_projectile(global_position, Vector2.RIGHT.rotated(angle) * 440.0, atk * 2.0, "pyre", 0.72)
			else:
				if hero_id in ["kaelen", "nyx"]:
					velocity = Vector2.RIGHT.rotated(angle) * 720.0
					dash_timer = 0.14
				_aoe_strike(210.0, atk * 2.1, active_core, 45.0)
			stats_changed.emit()
		"ultimate":
			if cd_ult > 0.0 or mp < 45.0:
				return
			mounted = false
			cd_ult = 12.0
			mp -= 45.0
			VoiceManager.play_hero_voice(hero_id, "ult", global_position)
			if hero_id == "tinker":
				mecha_timer = 14.0
				shield_hp += 120.0
			_aoe_strike(280.0, atk * 4.5, active_core, 110.0)
			stats_changed.emit()
		"interact":
			_try_interact_or_execute(angle)

func _melee_sweep(angle: float, rng: float, dmg: float, poise_dmg: float) -> void:
	if _world_ref and _world_ref.has_method("damage_breakable_walls_near"):
		_world_ref.damage_breakable_walls_near(global_position + Vector2.RIGHT.rotated(angle) * 48.0, 62.0)
	for e in get_tree().get_nodes_in_group("enemies"):
		if e.dead:
			continue
		var d := global_position.distance_to(e.global_position)
		if d <= rng + e.hit_radius and _has_line_of_sight(e.global_position):
			var diff := absf(angle_difference(global_position.angle_to_point(e.global_position), angle))
			if diff < 1.25:
				var mult := 1.0
				if riposte_timer > 0.0:
					mult = 2.8
					riposte_timer = 0.0
				elif shadow_crit:
					mult = 2.2
					shadow_crit = false
				e.take_damage(dmg * mult, self, active_core, poise_dmg)

func _aoe_strike(rad: float, dmg: float, el: String, poise_dmg: float) -> void:
	if _world_ref and _world_ref.has_method("damage_breakable_walls_near"):
		_world_ref.damage_breakable_walls_near(global_position, rad * 0.65)
	for e in get_tree().get_nodes_in_group("enemies"):
		if not e.dead and global_position.distance_to(e.global_position) <= rad and _has_line_of_sight(e.global_position):
			e.take_damage(dmg, self, el, poise_dmg)

func _try_interact_or_execute(_angle: float) -> void:
	for p in get_tree().get_nodes_in_group("players"):
		if p != self and p.downed and global_position.distance_to(p.global_position) < 95.0:
			p.downed = false
			p.hp = p.max_hp * 0.5
			p.invuln_timer = 2.0
			p.shield_hp += 60.0
			VoiceManager.play_sfx("shrine")
			return
	for e in get_tree().get_nodes_in_group("enemies"):
		if not e.dead and global_position.distance_to(e.global_position) < e.hit_radius + 80.0 and (e.stagger_timer > 0.0 or e.hp <= e.max_hp * 0.22):
			invuln_timer = 0.6
			hp = minf(max_hp, hp + max_hp * 0.20)
			_trigger_hitstop(0.10)
			e.take_damage(atk * 4.2, self, active_core, 0.0)
			return
	if _world_ref and _world_ref.has_method("interact_near"):
		_world_ref.interact_near(self)

func take_damage(amount: float, attacker: Node = null, telegraph: String = "amber_parryable") -> void:
	if dead or downed or invuln_timer > 0.0:
		return
	if parry_timer > 0.0 and telegraph != "crimson_unparryable":
		parry_timer = 0.0
		riposte_timer = 1.4
		invuln_timer = 0.55
		VoiceManager.play_hero_voice(hero_id, "parry", global_position)
		VoiceManager.play_sfx("parry")
		_trigger_hitstop(0.09)
		if attacker and attacker.has_method("apply_poise_damage"):
			attacker.apply_poise_damage(110.0)
		return
	var rem := amount * (0.78 if hero_id == "bram" else 1.0)
	if shield_hp > 0.0:
		var absorb := minf(shield_hp, rem)
		shield_hp -= absorb
		rem -= absorb
	if rem > 0.0:
		hp -= rem
		VoiceManager.play_hero_voice(hero_id, "hurt", global_position)
	if hp <= 0.0:
		var allies := 0
		for p in get_tree().get_nodes_in_group("players"):
			if p != self and not p.dead and not p.downed:
				allies += 1
		if allies > 0:
			hp = 1.0
			downed = true
			bleed_timer = 15.0
		else:
			hp = 0.0
			dead = true
			respawn_timer = 3.5
			if soul_integrity > 1:
				soul_integrity -= 1
				_recalc_max_hp()
	stats_changed.emit()

func _recalc_max_hp() -> void:
	var base := float(GameData.get_hero(hero_id).get("stats", {}).get("hp", 195))
	max_hp = maxf(60.0, roundf(base * (1.0 - (6 - soul_integrity) * 0.15)))
	hp = minf(hp, max_hp)

func _trigger_hitstop(duration: float) -> void:
	Engine.time_scale = 0.05
	get_tree().create_timer(duration, true, false, true).timeout.connect(func(): Engine.time_scale = 1.0)

func _spawn_projectile(pos: Vector2, vel: Vector2, dmg: float, el: String, life: float) -> void:
	if _world_ref and _world_ref.has_method("spawn_projectile"):
		_world_ref.spawn_projectile(pos, vel, dmg, el, life, self, false)

func _has_line_of_sight(target_pos: Vector2) -> bool:
	var space := get_world_2d().direct_space_state
	var q := PhysicsRayQueryParameters2D.create(global_position, target_pos, 1)
	return space.intersect_ray(q).is_empty()

func _find_nearest_enemy(max_d: float) -> Node2D:
	var best: Node2D = null
	var bd := max_d
	for e in get_tree().get_nodes_in_group("enemies"):
		if e.dead:
			continue
		var d := global_position.distance_to(e.global_position)
		if d < bd and _has_line_of_sight(e.global_position):
			bd = d
			best = e
	return best

func _find_human_leader() -> Node2D:
	for p in get_tree().get_nodes_in_group("players"):
		if not p.is_ai and not p.dead:
			return p
	return null

func _draw() -> void:
	if dead:
		return
	var h := GameData.get_hero(hero_id)
	var pal: Dictionary = h.get("character_design_2d", {}).get("palette", {})
	var coat := Color(str(pal.get("coat", pal.get("tunic", pal.get("armor", pal.get("robe", pal.get("jacket", pal.get("suit", "#15203b"))))))))
	var glow := Color(str(pal.get("accent_glow", "#cfa95e")))
	var hair := Color(str(pal.get("hair", "#e2e8f0")))
	var stride := sin(anim_time) * 5.0 if velocity.length() > 10.0 else 0.0
	var facing := -1.0 if cos(aim_angle) < 0.0 else 1.0

	# Ground Shadow
	draw_circle(Vector2(0, 14), 14.0, Color(0, 0, 0, 0.55))
	if shield_hp > 0.0 or parry_timer > 0.0:
		draw_arc(Vector2(0, -14), 28.0, 0.0, TAU, 24, Color("#fff3cf") if parry_timer > 0.0 else Color("#cfa95e"), 2.5)
	if downed:
		draw_rect(Rect2(-16, -4, 32, 14), coat)
		draw_string(ThemeDB.fallback_font, Vector2(-28, -22), "FALLEN", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color("#facc15"))
		return

	# Legs
	draw_rect(Rect2(-7 + stride * 0.4, -6, 5, 16), Color("#1c1917"))
	draw_rect(Rect2(2 - stride * 0.4, -6, 5, 16), Color("#1c1917"))
	# Torso & Coat
	draw_rect(Rect2(-10 * facing if facing > 0 else -10, -28, 20, 24), coat)
	draw_rect(Rect2(-3, -26, 6, 18), glow)
	# Head & Hair
	draw_rect(Rect2(-6, -40, 12, 12), Color("#ead8c8"))
	draw_rect(Rect2(-7, -45, 14, 7), hair)
	# Bram Shield
	if hero_id == "bram":
		draw_rect(Rect2(8 * facing - 5, -30, 12, 30), Color("#5c3419"))
	# Weapon
	var swing_off := 0.9 if swing_anim > 0.0 else 0.0
	var w_dir := Vector2.RIGHT.rotated(aim_angle + swing_off * facing)
	draw_line(Vector2(0, -16), Vector2(0, -16) + w_dir * 34.0, glow, 3.5)
	# Tinker Orbiting Drones
	if hero_id == "tinker":
		var t := Time.get_ticks_msec() * 0.0035
		draw_rect(Rect2(cos(t) * 24.0 - 3, -34, 6, 6), Color("#84cc16"))
		draw_rect(Rect2(cos(t + PI) * 24.0 - 3, -34, 6, 6), Color("#84cc16"))

	# Nameplate
	draw_string(ThemeDB.fallback_font, Vector2(-34, -52), display_name, HORIZONTAL_ALIGNMENT_CENTER, 68, 12, Color("#f2e8cf"))
