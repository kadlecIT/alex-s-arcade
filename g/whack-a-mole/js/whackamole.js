/*

	Whack-A-Mole v0
	copyright 2010 Christopher Scott Hernandez

	JavaScript/HTML game written as a challenge by my friend Rob Allen at work.

	This document is licensed as free software under the terms of the
	MIT License: http://www.opensource.org/licenses/mit-license.php

	Adapted for games.kadlec.tech by Kadlec IT Services (see SOURCE.txt): skins, touch/keyboard,
	responsive stage, no inline handlers/styles-in-markup, score hook. Same MIT license.

*/

var whackamole = whackamole || (function(window, undefined) {

	var game, score, popping, startTime, clicked, moles, gameTimeout, hits = 0, best = 0;

	var	liveClass = "wam-pesky-mole",
		deadClass = "wam-pesky-mole-dead",
		hidingInterval = 1500,
		poppingInterval = 750,
		moleLimit = 15,
		spriteCount = 1,
		spriteNo = 1;

	function $(id) { return document.getElementById(id); }
	function T(k, f) { return KG.t(k, f); }

	function getStyle(el, cssprop){
		if (el.currentStyle) {
			return el.currentStyle[cssprop];
		} else if (document.defaultView && document.defaultView.getComputedStyle) {
			return document.defaultView.getComputedStyle(el, "")[cssprop];
		}
	}

	function refreshHud() {
		$("pts").textContent = score;
		$("caught").textContent = hits + " / " + moles;
		$("best").textContent = best;
	}

	// pops get a little quicker as the round goes on
	function popTime() { return Math.max(520, poppingInterval - moles * 14); }

	game = {
		mode: "start",
		live: function() {
			this.mole.className = liveClass + " a" + spriteNo;
			this.mole.clicked = false;
			this.mode = "main";
		},
		// a successful tap: faster taps score more points
		hit: function() {
			var currentTime = (new Date).getTime();
			var pts = (Math.floor( ( ( popTime() - (currentTime - startTime) ) / popTime()) * 100 )) * 10;
			score += Math.max(pts, 50);
			hits++;
			this.mole.className = deadClass + " a" + spriteNo;
			this.mode = "dead";
		},
		move: function() {
			moles++;
			clicked = false;
			if (spriteCount > 1) { spriteNo = 1 + Math.floor(Math.random() * spriteCount); }
			this.mole.className = liveClass + " a" + spriteNo;
			if (game.cells) {
				// skin with fixed holes: pick a different hole than last time
				var n = Math.floor(Math.random() * game.cells.length);
				if (n === game.lastCell) { n = (n + 1 + Math.floor(Math.random() * (game.cells.length - 1))) % game.cells.length; }
				game.lastCell = n;
				var c = game.cells[n];
				this.mole.style.width = c.offsetWidth + "px";
				this.mole.style.height = c.offsetHeight + "px";
				this.mole.style.top = c.offsetTop + c.parentNode.offsetTop + "px";
				this.mole.style.left = c.offsetLeft + c.parentNode.offsetLeft + "px";
			} else {
			this.mole.style.top = Math.floor(Math.random() * (parseInt(getStyle(this.stage, "height")) - parseInt(getStyle(this.mole, "height")) ) ) + "px";
			this.mole.style.left = Math.floor(Math.random() * (parseInt(getStyle(this.stage, "width")) - parseInt(getStyle(this.mole, "width")) ) ) + "px";
			}
			startTime = (new Date).getTime();
		},
		togglePop: function() {
			this.mole.style.display = (popping) ? "block" : "none";
		},
		reset: function() {
			game.mode = "main";
			popping = false;
			hits = score = moles = 0;
		},
		showStart: function() {
			this.startScreen.hidden = false;
		}
	};

	function whack() {
		if (game.mode === "start" || game.mode === "end") { return; }
		if (game.mole.style.display !== "none" && !game.mole.clicked) {
			game.hit();
			game.mole.clicked = true;
			refreshHud();
			KG.score(score);
			window.clearTimeout(gameTimeout);
			step();
		}
	}

	function overlay(cls, title, text, btnText, onclick) {
		var o = document.createElement("div");
		o.className = "overlay " + cls;
		o.hidden = true;
		var h = document.createElement("h2"), p = document.createElement("p"), b = document.createElement("button");
		h.textContent = title; p.textContent = text; b.textContent = btnText; b.type = "button"; b.className = "pill";
		b.addEventListener("click", onclick);
		o.appendChild(h); o.appendChild(p); o.appendChild(b);
		o.h = h; o.p = p; o.b = b;
		return o;
	}

	function setup(elementId) {

		var mole, ss, es, stage;

		spriteCount = Number(KG.def.sprites) || 1;
		$("l-points").textContent = T("points", "Points");
		$("l-caught").textContent = T("caught", "Moles");
		$("help").textContent = T("helpText", $("help").textContent);
		document.title = T("startTitle", "Pop-Up Pals");

		// the mole (or animal)
		mole = game.mole = document.createElement("div");
		mole.className = liveClass + " a1";
		mole.style.display = "none";
		mole.setAttribute("role", "button");
		mole.setAttribute("aria-label", T("aria", "Mole"));
		mole.addEventListener("pointerdown", function(e) { e.preventDefault(); whack(); });

		ss = game.startScreen = overlay("start", T("startTitle", "Pop-Up Pals"), T("startText", ""), T("start", "Start"), function() {
			game.mode = "main";
			ss.hidden = true;
			step();
		});
		es = game.endScreen = overlay("end", "", "", T("again", "Play again"), function() {
			game.reset();
			game.mode = "main";
			es.hidden = true;
			mole.style.display = "none";
			refreshHud();
			step();
		});

		stage = game.stage = $(elementId);
		if (KG.def.holes) {
			// skin with a fixed grid of holes (cells are plain divs; the skin CSS draws them)
			var grid = document.createElement("div");
			grid.className = "holes";
			game.cells = [];
			for (var i = 0; i < KG.def.holes; i++) {
				var cell = document.createElement("div");
				cell.className = "hole";
				grid.appendChild(cell);
				game.cells.push(cell);
			}
			stage.appendChild(grid);
		}
		stage.appendChild(mole);
		stage.appendChild(ss);
		stage.appendChild(es);

		document.addEventListener("keydown", function(e) {
			if (e.key === " " || e.key === "Spacebar" || e.key === "Enter") {
				if (e.target && e.target.tagName === "BUTTON") { return; }
				e.preventDefault(); whack();
			}
		});
	}

	function step() {
		switch(game.mode) {
			case "start":
				game.showStart();
				break;
			case "dead":
				gameTimeout = setTimeout(function(){
					step();
				}, 500);
				game.mode = "main";
				break;
			case "main":
				refreshHud();
				if (moles >= moleLimit && !popping) {
					game.mode = "end";
					gameTimeout = setTimeout(step, 10);
					break;
				}
				game.live();
				game.togglePop();
				if (popping) game.move();
				popping = (popping) ? false : true;
				gameTimeout = setTimeout(step, (popping) ? hidingInterval : popTime());
				break;
			case "end":
			default:
				game.mole.style.display = "none";
				if (score > best) { best = score; }
				refreshHud();
				game.endScreen.h.textContent = T("endTitle", "All done!");
				game.endScreen.p.textContent = (T("endText", "You tapped %h of %m.") + " Score: " + score).replace("%h", hits).replace("%m", moles);
				game.endScreen.hidden = false;
				KG.gameover(score);
				break;
		}
	}

	return {
		setup: function(element) {
			setup(element);
			this.start();
		},
		start: function() {
			game.reset();
			game.mode = "start";
			refreshHud();
			step();
		}
	};

})(window);

KG.ready(function() { whackamole.setup("wam-game"); });
