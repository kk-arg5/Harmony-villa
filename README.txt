HARMONY VIEW – website (local version)

HOW TO OPEN
Double-click index.html to view the site in your browser.

The booking form needs the site to run from a web address, not from a file on disk.
To test the form on your computer, open a terminal in this folder and run:
    python3 -m http.server 8000
then visit http://localhost:8000

BOOKING EMAILS
Requests are sent through FormSubmit (formsubmit.co) to harmony.makarska@gmail.com.
The very first request triggers an activation email to that inbox. Click "Activate form"
in it once; after that, every request arrives as a normal email you can reply to.

EDITING TEXT
English text is in index.html. Croatian and German are in assets/js/i18n.js.
