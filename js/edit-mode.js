/* ===================================================================
   EDIT MODE  -  palinDRONE website
   ===================================================================

   WHAT THIS DOES
   --------------
   It lets you change the words on the website by clicking on them and
   typing, instead of opening the code in a text editor.

   HOW TO TURN IT ON
   -----------------
   Click the small "Edit this page" link at the very bottom of any
   page. A blue bar appears at the top of the screen.

   (It also turns on if you add #edit to the end of the web address,
   but you do not need to do that.)

   HOW TO SAVE WHAT YOU CHANGED
   ----------------------------
   Editing happens only in your browser. Nothing is saved until you
   press a button in the blue bar:

       "Save this page"  downloads the page with your changes in it.
                         Put that file back in the website folder,
                         replacing the old one.

       "Copy the code"   copies the page to your clipboard, so you can
                         paste it into a text editor and save it there.
                         Use this if the download does not work.

   IMPORTANT: refreshing or closing the tab before you save loses your
   changes. Save often.

   IS THIS SAFE TO LEAVE IN?
   -------------------------
   Yes. Someone who clicks the link is only changing their own copy on
   their own screen. They cannot change your real website.

   If you would rather visitors never see the link, delete this line
   from the footer of every HTML page:
       <p class="small"><a class="edit-link" href="#edit">Edit this page</a></p>
   Edit mode will still work by adding #edit to the web address.

   To remove the feature completely, delete this file as well, and the
   line that loads it from every HTML page.
   =================================================================== */


(function () {

  var running = false;    /* true once edit mode has been switched on */


  /* =================================================================
     PART 1: SWITCHING EDIT MODE ON
     ================================================================= */

  function startEditing() {

    if (running) {
      return;             /* already on, so do nothing */
    }
    running = true;

    makeTextEditable();
    buildBar();
    updateCount();
    document.body.classList.add("edit-mode-on");

    /* Put the screen back at the top so the new bar is visible. */
    try {
      window.scrollTo(0, 0);
    } catch (error) {
      /* Some browsers block this. It is not important enough to worry
         about, so we carry on. */
    }
  }


  /* Which parts of the page can be edited: headings, paragraphs,
     list items, captions and taglines. */
  var EDITABLE =
    ".guide-body h1, .guide-body h2, .guide-body h3, .guide-body p, .guide-body li," +
    " .section h1, .section h2, .section h3, .section p, .section li," +
    " .hero-text h1, .hero-text p, .card h3, .card p, .caption";

  function makeTextEditable() {
    var parts = document.querySelectorAll(EDITABLE);
    for (var i = 0; i < parts.length; i++) {
      /* Skip the "Edit this page" link's own paragraph. */
      if (parts[i].querySelector(".edit-link")) {
        continue;
      }
      parts[i].setAttribute("contenteditable", "true");
      parts[i].classList.add("is-editable");
    }
  }


  /* =================================================================
     PART 2: THE BLUE BAR AT THE TOP
     ================================================================= */

  var bar, counter;

  function buildBar() {
    bar = document.createElement("div");
    bar.className = "edit-bar";
    bar.setAttribute("data-edit-tool", "yes");
    document.body.insertBefore(bar, document.body.firstChild);
    showNormalButtons();
    counter = bar.querySelector(".edit-count");
  }


  /* The buttons you normally see. */
  function showNormalButtons() {
    bar.innerHTML =
      '<strong>Edit mode is on.</strong>' +
      '<span class="edit-count"></span>' +
      '<button type="button" id="edit-save">Save this page</button>' +
      '<button type="button" id="edit-copy">Copy the code</button>' +
      '<button type="button" id="edit-off">Turn off</button>';

    counter = bar.querySelector(".edit-count");

    document.getElementById("edit-save").addEventListener("click", savePage);
    document.getElementById("edit-copy").addEventListener("click", copyPage);
    document.getElementById("edit-off").addEventListener("click", askBeforeTurningOff);
  }


  /* How many yellow placeholders are left on this page. */
  function updateCount() {
    if (!counter) {
      return;
    }
    var left = document.querySelectorAll(".fill-in").length;

    if (left === 0) {
      counter.textContent = "Nothing left to fill in on this page.";
    } else if (left === 1) {
      counter.textContent = "1 yellow placeholder left on this page.";
    } else {
      counter.textContent = left + " yellow placeholders left on this page.";
    }
  }


  /* Shows a short message in the bar for a few seconds. */
  function say(message) {
    if (!counter) {
      return;
    }
    counter.textContent = message;
    window.setTimeout(updateCount, 6000);
  }


  /* =================================================================
     PART 3: CLEARING THE YELLOW HIGHLIGHTS AS YOU TYPE
     ================================================================= */

  /* While you type inside a yellow placeholder, mark it as "touched".
     The highlight is removed when you click away, not while you are
     still typing, so the cursor does not jump around. */
  document.addEventListener("input", function (event) {
    if (!running) {
      return;
    }

    var selection = window.getSelection();
    if (selection && selection.anchorNode) {
      var walker = selection.anchorNode;
      while (walker && walker !== document.body) {
        if (walker.nodeType === 1 && walker.classList.contains("fill-in")) {
          walker.setAttribute("data-touched", "yes");
          break;
        }
        walker = walker.parentNode;
      }
    }

    if (event.target && event.target.setAttribute) {
      event.target.setAttribute("data-edited", "yes");
    }
  });


  /* When you click somewhere else, clear the highlight on anything
     you typed in. */
  document.addEventListener("focusout", function () {
    if (!running) {
      return;
    }
    var touched = document.querySelectorAll('.fill-in[data-touched="yes"]');
    for (var j = 0; j < touched.length; j++) {
      unwrap(touched[j]);
    }
    updateCount();
  });


  /* Removes the yellow box but keeps the words inside it. */
  function unwrap(element) {
    var parent = element.parentNode;
    while (element.firstChild) {
      parent.insertBefore(element.firstChild, element);
    }
    parent.removeChild(element);
    parent.normalize();
  }


  function hasUnsavedChanges() {
    return document.querySelector('[data-edited="yes"]') !== null;
  }


  /* =================================================================
     PART 4: MAKING A CLEAN COPY OF THE PAGE TO SAVE
     =================================================================
     This removes the blue bar and all the editing marks, so the saved
     file looks exactly like a normal page again.
     ================================================================= */

  function cleanPageCode() {

    var copy = document.documentElement.cloneNode(true);

    /* Remove the blue bar. */
    var tools = copy.querySelectorAll('[data-edit-tool="yes"]');
    for (var a = 0; a < tools.length; a++) {
      tools[a].parentNode.removeChild(tools[a]);
    }

    /* Remove the editing marks. */
    var marked = copy.querySelectorAll(
      "[contenteditable], .is-editable, [data-edited], [data-touched]"
    );
    for (var b = 0; b < marked.length; b++) {
      marked[b].removeAttribute("contenteditable");
      marked[b].removeAttribute("data-edited");
      marked[b].removeAttribute("data-touched");
      marked[b].classList.remove("is-editable");
      if (marked[b].getAttribute("class") === "") {
        marked[b].removeAttribute("class");
      }
    }

    var body = copy.querySelector("body");
    body.classList.remove("edit-mode-on");
    if (body.getAttribute("class") === "") {
      body.removeAttribute("class");
    }

    return "<!DOCTYPE html>\n" + copy.outerHTML + "\n";
  }


  /* The file name of the page you are on, for example "about.html". */
  function pageFileName() {
    var path = window.location.pathname;
    var name = path.substring(path.lastIndexOf("/") + 1);
    return name || "index.html";
  }


  /* =================================================================
     PART 5: THE BUTTONS
     ================================================================= */

  /* "Save this page" downloads the edited page as a file. */
  function savePage() {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();      /* clears any last highlight */
    }

    try {
      var blob = new Blob([cleanPageCode()], { type: "text/html" });
      var address = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = address;
      link.download = pageFileName();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(function () {
        URL.revokeObjectURL(address);
      }, 10000);

      clearEditedMarks();
      say("Saved as " + pageFileName() + ". Put it back in the website folder, replacing the old one.");
    } catch (error) {
      say("The download did not work here. Use \u201cCopy the code\u201d instead.");
    }
  }


  /* "Copy the code" puts the whole page on your clipboard. */
  function copyPage() {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }

    var code = cleanPageCode();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () {
        clearEditedMarks();
        say("Copied. Paste it into " + pageFileName() + " in a text editor and save.");
      }, function () {
        say("Copying was blocked. Try \u201cSave this page\u201d instead.");
      });
    } else {
      say("Copying is not available here. Try \u201cSave this page\u201d instead.");
    }
  }


  /* Once your work is saved or copied, it is no longer unsaved. */
  function clearEditedMarks() {
    var edited = document.querySelectorAll('[data-edited="yes"]');
    for (var i = 0; i < edited.length; i++) {
      edited[i].removeAttribute("data-edited");
    }
  }


  /* "Turn off" goes back to the normal website. If there is unsaved
     work, it asks first, using the bar itself rather than a pop-up. */
  function askBeforeTurningOff() {

    if (!hasUnsavedChanges()) {
      turnOff();
      return;
    }

    bar.innerHTML =
      '<strong>You have changes that are not saved yet.</strong>' +
      '<span class="edit-count">Turning off now loses them.</span>' +
      '<button type="button" id="edit-save-first">Save this page first</button>' +
      '<button type="button" id="edit-off-anyway">Lose them and turn off</button>' +
      '<button type="button" id="edit-keep">Keep editing</button>';

    counter = bar.querySelector(".edit-count");

    document.getElementById("edit-save-first").addEventListener("click", function () {
      showNormalButtons();
      savePage();
    });

    document.getElementById("edit-off-anyway").addEventListener("click", turnOff);

    document.getElementById("edit-keep").addEventListener("click", function () {
      showNormalButtons();
      updateCount();
    });
  }


  function turnOff() {
    /* Reloading throws away the unsaved edits and gives back the
       normal page. */
    if (window.location.hash) {
      window.location.hash = "";
    }
    window.location.reload();
  }


  /* A browser warning if you close the tab with unsaved work.
     Some browsers ignore this, so it is a safety net, not a promise. */
  window.addEventListener("beforeunload", function (event) {
    if (running && hasUnsavedChanges()) {
      event.preventDefault();
      event.returnValue = "";
    }
  });


  /* =================================================================
     PART 6: WHAT SWITCHES IT ON
     ================================================================= */

  /* The "Edit this page" link in the footer. */
  document.addEventListener("click", function (event) {
    var target = event.target;
    while (target && target !== document.body) {
      if (target.classList && target.classList.contains("edit-link")) {
        event.preventDefault();
        startEditing();
        return;
      }
      target = target.parentNode;
    }
  });


  /* Someone typing #edit in the web address, now or later. */
  function checkAddress() {
    if (window.location.hash === "#edit") {
      startEditing();
    }
  }

  window.addEventListener("hashchange", checkAddress);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkAddress);
  } else {
    checkAddress();
  }

})();
