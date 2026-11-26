extends CharacterBody2D
class_name BossWarden
## Realm Warden Boss strictly bound to the Boss Sanctum Arena (x >= 5180) with Vine Armor & multi-projectile pattern.

signal boss_defeated(boss_id: String)

@export var boss_id: String = "boss_sylvanus"
@export var boss_name: String = "Sylvanus, Root-Bound Colossus"
@export var realm_id: String = "verdant_reach"
@export var max_hp: float = 2200.0
@export var max_poise: float = 200.0
@export var max_vine_armor: float = 400.0
@export var weakness_element: String = "pyre"
@export var atk: float = 30.0
@export var move_speed: float = 128.0
@export var hit_radius: float = 44.0

var hp: float = 2200.0
var poise: float = 200.0
var vine_armor: float = 400.0
var home_pos: Vector2 = Vector2(6280, 900)
var dead: bool = false
var stagger_timer: float = 0.0
var hit_flash: float = 0.0
var telegraph: String = ""
var telegraph_timer: float = 0.0
var cd_atk: float = 1.4
var cd_spec: float = 3.5
var _current_target: PlayerEntity = null
var _world_ref: Node = null

func _ready() -> void:
	z_index = 2
	add_to_group("enemies")
	add_to_group("bosses")
	var data := GameData.get_boss_for_realm(realm_id)
	if not data.is_empty():
		boss_id = str(data.get("id", boss_id))
		boss_name = str(data.get("name", boss_name))
		max_hp = float(data.get("hp", max_hp))
		max_poise = float(data.get("poise", max_poise))
		weakness_element = str(data.get("weakness", weakness_element))
	max_vine_armor = 400.0 if realm_id == "verdant_reach" else 0.0
	vine_armor = max_vine_armor
	hp = max_hp
	poise = max_poise
	home_pos = global_position
	if SaveManager.defeated_bosses.get(boss_id, false):
		dead = true
		visible = false
		$CollisionShape2D.set_deferred("disabled", true)

func _physics_process(delta: float) -> void:
	if dead:
		return
	hit_flash = maxf(0.0, hit_flash - delta)
	cd_atk = maxf(0.0, cd_atk - delta)
	cd_spec = maxf(0.0, cd_spec - delta)

	if stagger_timer > 0.0:
		stagger_timer = maxf(0.0, stagger_timer - delta)
		velocity = Vector2.ZERO
		queue_redraw()
		return

	if not telegraph.is_empty():
		telegraph_timer -= delta
		velocity = Vector2.ZERO
		if telegraph_timer <= 0.0:
			var t_kind := telegraph
			telegraph = ""
			if _current_target and not _current_target.dead and global_position.distance_to(_current_target.global_position) < hit_radius + 64.0:
				_current_target.take_damage(atk * (1.45 if t_kind == "crimson_unparryable" else 1.0), self, t_kind)
		queue_redraw()
		return

	_current_target = _find_sanctum_target()
	if _current_target:
		var d := global_position.distance_to(_current_target.global_position)
		if d > hit_radius + 36.0:
			velocity = global_position.direction_to(_current_target.global_position) * move_speed
		else:
			velocity = Vector2.ZERO
			if cd_atk <= 0.0:
				cd_atk = 1.45
				telegraph = "crimson_unparryable" if randf() < 0.34 else "amber_parryable"
				telegraph_timer = 0.54
		if cd_spec <= 0.0 and _world_ref and _world_ref.has_method("spawn_projectile"):
			cd_spec = 3.6
			var base_a := global_position.angle_to_point(_current_target.global_position)
			for i in range(8):
				var ba := base_a + (TAU / 8.0) * i
				_world_ref.spawn_projectile(global_position, Vector2.RIGHT.rotated(ba) * 265.0, atk * 0.85, "pyre", 1.8, self, true)
	elif global_position.distance_to(home_pos) > 18.0:
		velocity = global_position.direction_to(home_pos) * move_speed * 0.85
		if hp < max_hp:
			hp = minf(max_hp, hp + max_hp * 0.1 * delta)
			vine_armor = minf(max_vine_armor, vine_armor + 50.0 * delta)
	else:
		velocity = Vector2.ZERO

	move_and_slide()
	# Strictly enforce Boss Sanctum walls
	global_position.x = clampf(global_position.x, 5210.0, 7010.0)
	global_position.y = clampf(global_position.y, 185.0, 1615.0)
	queue_redraw()

func _find_sanctum_target() -> PlayerEntity:
	var best: PlayerEntity = null
	var bd := 1250.0
	for p in get_tree().get_nodes_in_group("players"):
		if p.dead or p.downed:
			continue
		if p.global_position.x < 5180.0:
			continue
		var d := global_position.distance_to(p.global_position)
		if d < bd:
			bd = d
			best = p
	return best

func apply_poise_damage(amount: float) -> void:
	poise -= amount
	if poise <= 0.0:
		poise = max_poise
		stagger_timer = 2.8
		telegraph = ""

func take_damage(amount: float, _attacker: Node = null, el: String = "", poise_dmg: float = 20.0) -> void:
	if dead:
		return
	var dmg := amount
	if vine_armor > 0.0:
		var burn := dmg * (3.5 if el == weakness_element else 0.75)
		vine_armor = maxf(0.0, vine_armor - burn)
		dmg *= 0.25 if el != weakness_element else 1.2
	if stagger_timer > 0.0:
		dmg *= 1.5
	hp -= dmg
	hit_flash = 0.14
	apply_poise_damage(poise_dmg)
	if hp <= 0.0:
		hp = 0.0
		dead = true
		visible = false
		$CollisionShape2D.set_deferred("disabled", true)
		SaveManager.defeated_bosses[boss_id] = true
		SaveManager.shards += 6
		SaveManager.save_game()
		boss_defeated.emit(boss_id)

func _draw() -> void:
	if dead:
		return
	draw_circle(Vector2(0, 18), hit_radius * 0.9, Color(0, 0, 0, 0.6))
	var armor_col := Color("#ffffff") if hit_flash > 0.0 else Color("#2f3e2e")
	# Towering Stag-Horned Stone Colossus
	draw_rect(Rect2(-28, -50, 56, 52), armor_col)
	draw_rect(Rect2(-16, -70, 32, 22), Color("#3d352e"))
	# Stag Horns
	draw_line(Vector2(-12, -70), Vector2(-28, -96), Color("#cfa95e"), 4.0)
	draw_line(Vector2(12, -70), Vector2(28, -96), Color("#cfa95e"), 4.0)
	# Glowing Eyes & Vine Armor Aura
	draw_rect(Rect2(-10, -62, 6, 4), Color("#facc15"))
	draw_rect(Rect2(4, -62, 6, 4), Color("#facc15"))
	if vine_armor > 0.0:
		draw_arc(Vector2(0, -28), hit_radius + 10.0, 0.0, TAU, 28, Color("#8b5cf6"), 3.0)
	if not telegraph.is_empty():
		var t_col := Color("#cf2a2a") if telegraph == "crimson_unparryable" else Color("#facc15")
		draw_arc(Vector2(0, -28), hit_radius + 16.0, 0.0, TAU, 28, t_col, 4.0)
