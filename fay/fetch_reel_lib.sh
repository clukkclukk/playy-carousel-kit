#!/bin/sh
# Downloads the FAY reel clip library + music from Drive (link shared) into $1 (default ./lib)
D=${1:-lib}; mkdir -p "$D"
for id in 14PzpUrTmsAixlAi4BjDebKAgZg-3wX9f 1Ie6t1sOT60ujKR5flyRk5_Vb-FJ7AXj9 1dLUFDp0Wt6X4g-a76L1RxZXbfPPbYNe2 1IUXTX9GfEh07lwOtdu67WCAQWWIk0RCJ 1CtE6FV8Dh9lARGGnQuGszu8F2lq8YcsB 1p9fvvyRUBxlv8pKBtj_vCFnLz27Tspc0 1jR468IT1j7ynDjQlUxYEsjRZV-CRh36U 1AXwiXTBHfPR6ugAo21eA6KlqEDFbqLqx 1op7298RkohyLOcakwKH3k1pWTcZ7i2T4 1Ak07x3Z6s4xm613jmBIh6v4hcNWefKdI 1FqOSdacJKnD4Qa9iViGqG5nt9zQjUCNt; do
  curl -sL -o "$D/_p.zip" "https://drive.google.com/uc?export=download&id=$id" && unzip -q -o "$D/_p.zip" -d "$D" && rm -f "$D/_p.zip"
done
ls "$D"/*.mp4 | wc -l
