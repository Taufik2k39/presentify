from __future__ import annotations

from pathlib import Path
from typing import TYPE_CHECKING

import torch
from torch import nn
from ultralytics.nn import tasks
from ultralytics.nn.modules import C3k2, GhostBottleneck
from ultralytics.nn.modules.block import PSABlock

if TYPE_CHECKING:
    from ultralytics import YOLO

CONFIG_PATH = Path(__file__).resolve().parent / "configs" / "light_yolo26.yaml"


class GhostC3k2(C3k2):
    """C3k2 variant that replaces dense bottlenecks with Ghost bottlenecks."""

    def __init__(
        self,
        c1: int,
        c2: int,
        n: int = 1,
        c3k: bool = False,
        e: float = 0.5,
        attn: bool = False,
        g: int = 1,
        shortcut: bool = True,
    ) -> None:
        super().__init__(c1, c2, n, c3k, e, attn, g, shortcut)
        self.m = nn.ModuleList(
            nn.Sequential(
                GhostBottleneck(self.c, self.c),
                PSABlock(self.c, attn_ratio=0.5, num_heads=max(self.c // 64, 1)),
            )
            if attn
            else GhostBottleneck(self.c, self.c)
            for _ in range(n)
        )


def register_light_yolo26_modules() -> None:
    """Register GhostC3k2 as the C3k2 implementation during YAML parsing."""
    tasks.C3k2 = GhostC3k2
    torch.serialization.add_safe_globals([GhostC3k2])


def build_light_yolo26(verbose: bool = False) -> YOLO:
    """Build the Light-YOLOv26 architecture with custom Ultralytics modules."""
    register_light_yolo26_modules()
    from ultralytics import YOLO

    model = YOLO(str(CONFIG_PATH), verbose=verbose)
    head = model.model.model[-1]
    if (
        type(head).__name__ != "Detect"
        or head.reg_max != 1
        or not isinstance(head.dfl, nn.Identity)
        or getattr(head, "one2one_cv2", None) is None
    ):
        raise RuntimeError("Konfigurasi Light-YOLOv26 tidak membentuk head NMS-free tanpa DFL.")
    return model
