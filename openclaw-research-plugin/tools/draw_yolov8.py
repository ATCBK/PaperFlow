import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'PlotNeuralNet'))
from pycore.tikzeng import *

# Define an optimized YOLOv8-like architecture
# Analyzed by Diagram Visual Inspector
# Fixes:
# 1. Aligned the Backbone horizontally for clarity
# 2. Stacked the PANet/Neck Heads vertically below each other
# 3. Added the explicit skip-connections from Backbone to the corresponding Heads
# 4. Fixed the directional arrows to represent Top-Down flow correctly

arch = [
    to_head( 'PlotNeuralNet' ),
    to_cor(),
    to_begin(),
    
    # Input Image
    to_input('PlotNeuralNet/examples/fcn8s/cats.jpg', width=8, height=8),

    # ================= BACKBONE =================
    to_Conv("conv1", 640, 64, offset="(0,0,0)", to="(0,0,0)", height=64, depth=64, width=2, caption="Conv" ),
    to_Pool("pool1", offset="(0,0,0)", to="(conv1-east)"),
    
    to_Conv("p3", 320, 128, offset="(1.5,0,0)", to="(pool1-east)", height=32, depth=32, width=4, caption="P3 (C2f)" ),
    to_connection( "pool1", "p3"),
    to_Pool("pool2", offset="(0,0,0)", to="(p3-east)"),
    
    to_Conv("p4", 160, 256, offset="(1.5,0,0)", to="(pool2-east)", height=16, depth=16, width=8, caption="P4 (C2f)" ),
    to_connection( "pool2", "p4"),
    to_Pool("pool3", offset="(0,0,0)", to="(p4-east)"),

    to_Conv("p5", 80, 512, offset="(1.5,0,0)", to="(pool3-east)", height=8, depth=8, width=16, caption="P5 (C2f)" ),
    to_connection( "pool3", "p5"),

    to_Conv("sppf", 80, 512, offset="(1.0,0,0)", to="(p5-east)", height=8, depth=8, width=16, caption="SPPF" ),
    to_connection( "p5", "sppf"),

    # ================= NECK & HEADS =================
    # Head P5 (Large objects) - Directly aligned with SPPF
    to_Conv("head_p5", 20, 1024, offset="(3.5,0,0)", to="(sppf-east)", height=4, depth=4, width=32, caption="Head P5" ),
    to_SoftMax("out_p5", 84 ,"(1.5,0,0)", "(head_p5-east)", caption="Det 20x20"  ),
    to_connection("head_p5", "out_p5"),

    # Head P4 (Medium objects) - Aligned vertically BELOW Head P5
    # The X-coordinate is identical to head_p5, but Y is shifted down by 8 units
    to_Conv("head_p4", 40, 512, offset="(0,-8,0)", to="(head_p5-west)", height=8, depth=8, width=16, caption="Head P4" ),
    to_SoftMax("out_p4", 84 ,"(1.5,0,0)", "(head_p4-east)", caption="Det 40x40"  ),
    to_connection("head_p4", "out_p4"),

    # Head P3 (Small objects) - Aligned vertically BELOW Head P4
    to_Conv("head_p3", 80, 256, offset="(0,-8,0)", to="(head_p4-west)", height=16, depth=16, width=8, caption="Head P3" ),
    to_SoftMax("out_p3", 84 ,"(1.5,0,0)", "(head_p3-east)", caption="Det 80x80"  ),
    to_connection("head_p3", "out_p3"),

    # ================= CROSS CONNECTIONS (FPN / PANet) =================
    # SPPF connects to Head P5
    to_connection( "sppf", "head_p5"),

    # Skip connections from Backbone to the corresponding Heads
    to_connection( "p4", "head_p4"),
    to_connection( "p3", "head_p3"),
    
    # Top-Down Feature Fusion (FPN) arrows
    to_connection( "sppf", "head_p4"),
    to_connection( "head_p4", "head_p3"),

    to_end()
]

def main():
    namefile = "yolov8_arch"
    to_generate(arch, namefile + '.tex' )
    print(f"Generated optimized {namefile}.tex successfully!")

if __name__ == '__main__':
    main()
