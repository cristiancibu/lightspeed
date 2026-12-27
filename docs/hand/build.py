# Makes a person with MakeHuman's add-on for Blender (MPFB), with its bones and a skin, and saves it.
import bpy, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import WORK, ASSETS
from bl_ext.user_default.mpfb.services.humanservice import HumanService

bpy.ops.wm.read_factory_settings(use_empty=True)
# With its feet on the ground the bones of a person made without a window are not where the body is.
base = HumanService.create_human(mask_helpers=True, detailed_helpers=False, extra_vertex_groups=True, feet_on_ground=False, scale=0.1)
HumanService.add_builtin_rig(base, "default")
HumanService.set_character_skin(ASSETS + "/skins/young_caucasian_male/young_caucasian_male.mhmat", base, skin_type="GAMEENGINE")
bpy.ops.wm.save_as_mainfile(filepath=WORK + "/human.blend")
