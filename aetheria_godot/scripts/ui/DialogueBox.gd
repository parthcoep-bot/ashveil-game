extends CanvasLayer
## Enlarged readable gothic dialogue box (22px+) with speaker badge.

@onready var panel: PanelContainer = $Panel
@onready var speaker_lbl: Label = $Panel/VBox/SpeakerLbl
@onready var body_lbl: RichTextLabel = $Panel/VBox/BodyLbl

func _ready() -> void:
	panel.visible = false

func open_dialogue(speaker: String, text: String) -> void:
	speaker_lbl.text = speaker.to_upper()
	body_lbl.text = text
	panel.visible = true

func _on_close_pressed() -> void:
	panel.visible = false
