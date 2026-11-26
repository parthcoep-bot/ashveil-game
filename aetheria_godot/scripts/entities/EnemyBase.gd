extends CharacterBody2D
class_name EnemyBase
## Zone-bound Gothic enemy with line-of-sight aggro, home leashing, Amber/Crimson telegraphs, and Poise stagger.

@export var enemy_name: String = "Pilgrim Wolf"
@export var max_hp: float = 130.0
@export var max_poise: float = 60.0
@export var atk: float = 16.0
@export var move_speed: float = 140.0
@export var hit_radius: float = 22.0
@export var aggro_radius: float = 380.0
@export var leash_radius: float = 540.0

var hp: float = 130.0
var poise: float = 60.0
var home_pos: Vector2 = Vector2.ZERO
var dead: bool = false
var stagger_timer: float = 0.0
var hit_flash: float = 0.0
var telegraph: String = ""
var telegraph_timer: float = 0.0
var cd_atk: float = 1.2
var _current_target: PlayerEntity = null

func _ready() -> void:
	z_index = 2
	add_to_group("enemies")
	hp = max_hp
	poise = max_poise
	home_pos = global_position

func _physics_process(delta: float) -> void:
	if dead:
		return
	hit_flash = maxf(0.0, hit_flash - delta)
	cd_atk = maxf(0.0, cd_atk - delta)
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
			if _current_target and not _current_target.dead and global_position.distance_to(_current_target.global_position) < hit_radius + 58.0 and _has_los(_current_target.global_position):
				_current_target.take_damage(atk * (1.45 if t_kind == "crimson_unparryable" else 1.0), self, t_kind)
		queue_redraw()
		return

	var dist_home := global_position.distance_to(home_pos)
	_current_target = _find_valid_target(dist_home)

	if _current_target:
		var d := global_position.distance_to(_current_target.global_position)
		if d > hit_radius + 32.0:
			velocity = global_position.direction_to(_current_target.global_position) * move_speed
		else:
			velocity = Vector2.ZERO
			if cd_atk <= 0.0:
				cd_atk = 1.65
				telegraph = "amber_parryable"
				telegraph_timer = 0.52
	elif dist_home > 16.0:
		velocity = global_position.direction_to(home_pos) * move_speed * 0.85
		if hp < max_hp and dist_home < 80.0:
			hp = minf(max_hp, hp + max_hp * 0.08 * delta)
	else:
		velocity = Vector2.ZERO

	move_and_slide()
	# Keep courtyard mobs outside Safe Sanctuary (x < 2380) and Boss Sanctum (x >= 5030)
	global_position.x = clampf(global_position.x, 2400.0, 5010.0)
	queue_redraw()

func _find_valid_target(dist_home: float) -> PlayerEntity:
	if dist_home > leash_radius:
		return null
	var best: PlayerEntity = null
	var bd := aggro_radius
	for p in get_tree().get_nodes_in_group("players"):
		if p.dead or p.downed:
			continue
		if p.global_position.x < 2380.0 or p.global_position.x >= 5030.0:
			continue
		var d := global_position.distance_to(p.global_position)
		if d < bd and _has_los(p.global_position):
			bd = d
			best = p
	return best

func _has_los(target_pos: Vector2) -> bool:
	var space := get_world_2d().direct_space_state
	var q := PhysicsRayQueryParameters2D.create(global_position, target_pos, 1)
	return space.intersect_ray(q).is_empty()

func apply_poise_damage(amount: float) -> void:
	poise -= amount
	if poise <= 0.0:
		poise = max_poise
		stagger_timer = 2.6
		telegraph = ""

func take_damage(amount: float, _attacker: Node = null, _el: String = "", poise_dmg: float = 20.0) -> void:
	if dead:
		return
	var dmg := amount * (1.5 if stagger_timer > 0.0 else 1.0)
	hp -= dmg
	hit_flash = 0.14
	apply_poise_damage(poise_dmg)
	if hp <= 0.0:
		hp = 0.0
		dead = true
		SaveManager.shards += 1
		queue_free()

func _draw() -> void:
	if dead:
		return
	draw_circle(Vector2(0, 12), 16.0, Color(0, 0, 0, 0.5))
	var body_col := Color("#ffffff") if hit_flash > 0.0 else Color("#4a1a1a")
	draw_rect(Rect2(-11, -26, 22, 28), body_col)
	draw_circle(Vector2(0, -32), 8.0, Color("#cfa95e"))
	if not telegraph.is_empty():
		var t_col := Color("#cf2a2a") if telegraph == "crimson_unparryable" else Color("#facc15")
		draw_arc(Vector2(0, -16), 34.0, 0.0, TAU, 20, t_col, 3.0)
	draw_rect(Rect2(-22, -48, 44, 5), Color("#080605"))
	draw_rect(Rect2(-22, -48, 44 * maxf(0.0, hp / max_hp), 5), Color("#cf2a2a"))
