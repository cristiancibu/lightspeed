# Where the work is done and where MakeHuman's assets are: both are given by whoever runs these.
import os
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ["HAND_WORK"]
ASSETS = os.environ["MAKEHUMAN_ASSETS"]
os.makedirs(WORK, exist_ok=True)
