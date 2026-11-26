extends Node2D
class_name InteractableProp
## Typed interactable world prop (Shrine, NPC, Forge, Relic Chest, Lever, Portal).

signal interacted(prop: InteractableProp, by_player: Node2D)

@export var prop_id: String = ""
@export var prop_type: String = "shrine"
@export var label: String = "Interact"
@export var used: bool = false
@export var target_id: String = ""

func trigger_interact(by_player: Node2D) -> void:
	interacted.emit(self, by_player)
