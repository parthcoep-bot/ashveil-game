extends Node
## Real-human voice & gothic SFX engine with 750ms grunt throttling & procedural AudioStreamGenerator fallback.

var _last_grunt_ms: Dictionary = {}
var _stream_cache: Dictionary = {}
var _sfx_player: AudioStreamPlayer

func _ready() -> void:
	_sfx_player = AudioStreamPlayer.new()
	_sfx_player.bus = &"SFX"
	add_child(_sfx_player)

func play_hero_voice(hero_id: String, cue_key: String, world_pos: Vector2 = Vector2.ZERO) -> void:
	var now := Time.get_ticks_msec()
	var throttle_key := hero_id + "_" + cue_key
	if cue_key in ["attack", "hurt"] and now - int(_last_grunt_ms.get(throttle_key, 0)) < 750:
		return
	_last_grunt_ms[throttle_key] = now

	var hero := GameData.get_hero(hero_id)
	var vp: Dictionary = hero.get("voice_pack", {})
	var cues: Dictionary = vp.get("cues", {})
	var path_or_arr: Variant = cues.get(cue_key, "")
	var path := ""
	if typeof(path_or_arr) == TYPE_ARRAY and path_or_arr.size() > 0:
		path = str(path_or_arr[randi() % path_or_arr.size()])
	elif typeof(path_or_arr) == TYPE_STRING:
		path = path_or_arr

	if not path.is_empty() and ResourceLoader.exists(path):
		_play_clip(path, vp.get("bus", "HeroVoice"), world_pos)
	else:
		# Graceful synth cue fallback when optional .ogg voice files are not yet dropped in
		play_sfx(cue_key)

func play_boss_voice(realm_id: String, world_pos: Vector2 = Vector2.ZERO) -> void:
	var boss := GameData.get_boss_for_realm(realm_id)
	var path: String = boss.get("roar", "")
	var bus: String = boss.get("voice_bus", "BossGothic")
	if not path.is_empty() and ResourceLoader.exists(path):
		_play_clip(path, bus, world_pos)
	else:
		play_sfx("boss_roar")

func _play_clip(path: String, bus_name: String, world_pos: Vector2) -> void:
	var stream: AudioStream = _stream_cache.get(path)
	if stream == null:
		stream = load(path)
		_stream_cache[path] = stream
	if stream == null:
		return
	if world_pos != Vector2.ZERO:
		var p2d := AudioStreamPlayer2D.new()
		p2d.stream = stream
		p2d.bus = StringName(bus_name)
		p2d.global_position = world_pos
		p2d.max_distance = 1200.0
		get_tree().current_scene.add_child(p2d)
		p2d.finished.connect(p2d.queue_free)
		p2d.play()
	else:
		var p := AudioStreamPlayer.new()
		p.stream = stream
		p.bus = StringName(bus_name)
		add_child(p)
		p.finished.connect(p.queue_free)
		p.play()

func play_sfx(kind: String) -> void:
	var freq := 220.0
	var dur := 0.12
	match kind:
		"attack", "slash":
			freq = 310.0; dur = 0.08
		"parry":
			freq = 980.0; dur = 0.16
		"dodge":
			freq = 180.0; dur = 0.10
		"skill":
			freq = 520.0; dur = 0.18
		"ult", "link_art":
			freq = 640.0; dur = 0.28
		"hurt", "hit":
			freq = 120.0; dur = 0.14
		"shrine":
			freq = 740.0; dur = 0.30
		"gate", "boss_roar":
			freq = 92.0; dur = 0.35
	_play_synth_tone(freq, dur)

func _play_synth_tone(freq: float, dur: float) -> void:
	var gen := AudioStreamGenerator.new()
	gen.mix_rate = 22050.0
	gen.buffer_length = dur + 0.05
	var p := AudioStreamPlayer.new()
	p.stream = gen
	p.bus = &"SFX"
	p.volume_db = -12.0
	add_child(p)
	p.play()
	var pb := p.get_stream_playback() as AudioStreamGeneratorPlayback
	if pb:
		var frames := int(gen.mix_rate * dur)
		for i in range(frames):
			var t := float(i) / gen.mix_rate
			var env := maxf(0.0, 1.0 - (t / dur))
			var sample := sin(TAU * freq * t) * 0.35 * env
			pb.push_frame(Vector2(sample, sample))
	get_tree().create_timer(dur + 0.08).timeout.connect(p.queue_free)
