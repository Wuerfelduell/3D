#!/bin/bash
# bake.sh knight|boss metal|cloth [res] [spp]   clears old maps first; fails loudly
cd "$(dirname "$0")"; L=../../tools/blender-5.2.6/blender-5.2.6-windows-x64/blender.exe; BL=${BLENDER:-$([ -f $L ] && echo $L || echo blender)}
rm -f work/$1_$2_{base,orm,normal}.{png,jpg} work/$1_$2_uv.npy
"$BL" -b --factory-startup -t ${5:-2} -P bake.py -- $1 $2 ${3:-1024} ${4:-8} > work/$1_$2.log 2>&1
grep -q '^DONE' work/$1_$2.log && echo "$1 $2 $(grep ^DONE work/$1_$2.log)" || { echo "FAILED $1 $2"; tail -3 work/$1_$2.log; }
