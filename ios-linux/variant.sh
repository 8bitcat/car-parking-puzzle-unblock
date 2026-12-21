# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Car Parking Puzzle har bara en variant.
#   . ios-linux/variant.sh [parking]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-parking}
case "$VARIANT" in
  parking) APPNAMN=CarParking; BUNDLE=io.eightbitcat.carparkingunblock; APPID=6850263712; NAMN="Car Parking Puzzle"; SCHEMA=parking ;;
  *) echo "okänd variant «$VARIANT» (parking)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
