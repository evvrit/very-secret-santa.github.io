# Wishlist backend setup

1. Create a new Google Sheet. Leave the first tab empty; rows get added as people save.
2. In the sheet, open **Extensions > Apps Script**, replace the default code with `Code.gs`, and save.
3. Back in the repo, run `python wishlist_codes.py` (it reads `codes.txt`) and copy the JSON it prints.
4. In the Apps Script editor, go to **Project Settings > Script Properties**, add a property named `CODES`, and paste the JSON as its value.
5. Click **Deploy > New deployment**, choose type **Web app**, set *Execute as* to **Me** and *Who has access* to **Anyone**, then deploy and authorize.
6. Copy the web app URL (ends in `/exec`) into `API_URL` near the top of `wishlists.html`.

If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
