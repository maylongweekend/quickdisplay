/*

QUICK DISPLAY
(a simple display webapp -- for SMART boards and educational interactive whiteboards)
Author: Mr L (2026)


LICENSE: You can do what you like with this code as long as:
 - you release any derivative works for free
 - you in no way use generative AI or large-language models to modify, edit, analyze, train, or otherwise interact with this code
 - you are an individual user ONLY


CODE NOTE:
I know I'm a messy coder. I love using && as one-line if...then and I know it's bad.  I don't care.


THE TODO LIST

 - WISHLIST:
	- desk pet
	- click to reveal boxes that dynamically grow to reveal the answer - https://codepen.io/jtcattelan/pen/RwKdjdm
	- layout saving
	- rainbow borders? https://codepen.io/simeydotme/pen/eYXPLEP
	- sparticles - https://github.com/simeydotme/sparticles
 - FANCY WALLPAPERS:
	- other ideas from https://htmlhub.org
	- https://bookofshapes.com/
	- VANTA net will be a good option
	- flow field - https://codepen.io/lukeslp/pen/VYjpBzx
	- CSS wallpaper, paste in gradient from gradientmagic?
	- auto remove text background-image or background if copypasted in
	- better matrix implementation
 - CLOCK AND TIME:
	- stopwatch/timer
	- flip clock - https://codepen.io/editor/lukeslp/pen/019f62ae-89ac-7dc7-98f7-f4f7cfe8d392
 - bugs:
 	- some kind of delete bug - only seems to happen with title text objects?
		- pagination won't move some title text after deleting other items
	- main background blue video doesn't loop
	- right click paste > menu item appears if clipboard has item, fix firefox issues
	- shadow on analog clock
	- elements with background shadows extend too wide? - firefox only, not on text

 */







//all classes extend from BaseObject ...
//see:
//moveableobject.js
//objects.js
//backgrounds.js
//diceroller.js
//drawing.js











/*
	------------------------------------
		SET UP
	------------------------------------
*/


//master object array
let AllObjects = [];

//background layer array
let AllBackgrounds = [];

//effect layer array
let AllEffects = [];

//currently animating a page change
let pageIsChanging = false;

//emoji picker is open
//don't use hotkeys
let bEmojiPickerOpen = false;

//quick log
function log(s) {
	console.log("**QUICK DISPLAY**: " + s);
}

//keypress detect
document.addEventListener('keyup', function(event) {
	//check if any context menus are open
	let t = document.getElementsByClassName("context");
	let bContextOpen = false;
	for ( let entry of t ) {
		//check if any context menus are open
		if ( entry && $(entry).css('display') != 'none' ) {
			bContextOpen = true;
		}
	}
	//don't process keypresses when searching emojis!
	if ( bEmojiPickerOpen ) {
		return;
	}
	switch ( event.key ) {
		//TEST
		//TODO: delete this
		case "t":
			//AllObjects.push(new DrawingObj());
			break;
		//OBJECTS: space bar
		case " ":
			for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
				!bContextOpen && Obj && Obj.IsOnPage() && Obj.SpaceBar();
			}
			break;
		//OBJECTS: paint
		case "p":
			!bContextOpen && StartDrawing();
			break;
		//OBJECTS: erase
		case "e":
			for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
				if ( Obj && Obj.IsOnPage() && Obj instanceof DrawingObj ) {
					!bContextOpen && Obj.buttonerase.click();
				}
			}
			break;
		//OBJECTS: paint go back to mouse control
		case "m":
			for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
				if ( Obj && Obj instanceof DrawingObj ) {
					!bContextOpen && Obj.buttonmouse.click();
				}
			}
		//SETTINGS: blur toggle
		case "b":
			ToggleBlur();
			break;
		//SETTINGS: grid toggle
		case ";":
			$(".grid-overlay").toggle();
			break;
		//SETTINGS: show hidden
		case "s":
			ShowHidden();
			break;
		//PAGES
		case "ArrowLeft":
			MovePage(-1);
			break;
		//PAGES
		case "ArrowRight":
			MovePage(1);
			break;
		//OBJECT: delete
		case "Delete":
			for ( let Obj of AllObjects ) {
				if ( Obj.menu && $(Obj.menu).css('display') != 'none' ) {
					for ( let Child of Obj.menu.children ) {
						$(Child).attr("data-action") == "delete" && Child.click();
					}
				}
			}
			break;
		//OBJECT: hide
		case "h":
			for ( let Obj of AllObjects ) {
				if ( Obj.menu && $(Obj.menu).css('display') != 'none' ) {
					for ( let Child of Obj.menu.children ) {
						$(Child).attr("data-action") == "hide" && Child.click();
					}
				}
			}
			break;
	}
});

//mouse right click saved location
const rcloc = {
	x: "0px",
	y: "0px"
};

//current mouse location at all times
const mloc = {
	x: "0px",
	y: "0px"
};

//for grabbing video input streams
const vidconstraints = {
	video: true
};

//update this list if you add/remove pokemon from assets/poke_gifs directory
const PokeList = `abra.gif,aerodactyl.gif,alakazam.gif,articuno.gif,beautifly.gif,beedrill.gif,bellossom.gif,bellsprout.gif,blastoise.gif,bulbasaur.gif,butterfree.gif,caterpie.gif,celebi.gif,chansey.gif,charizard.gif,charmander.gif,charmeleon.gif,chespin.gif,chikorita.gif,clefable.gif,clefairy.gif,cleffa.gif,cloyster.gif,corsola.gif,cubone.gif,cyndaquil.gif,dedenne.gif,dewgong.gif,diglett.gif,ditto.gif,dragonite.gif,dratini.gif,dugtrio.gif,eevee1.gif,eevee2-starter.gif,electabuzz.gif,espeon.gif,farfetchd.gif,fennekin.gif,flareon.gif,flygon.gif,froakie.gif,furret.gif,gastly.gif,gengar.gif,girafarig.gif,glaceon.gif,groudon.gif,growlithe.gif,gyarados.gif,heracross.gif,hooh.gif,horsea.gif,houndoom.gif,igglybuff.gif,jigglypuff.gif,jolteon.gif,kyogre.gif,lapras.gif,latias.gif,latios.gif,leafeon.gif,litten.gif,lugia.gif,marill.gif,meowth.gif,mew.gif,mewtwo.gif,milotic.gif,mimikyu.gif,minun.gif,moltres.gif,mudkip.gif,ninetales.gif,onix.gif,pachirisu.gif,pichu.gif,pidgeot.gif,pidgey.gif,pikachu1.gif,pikachu2-f.gif,pikachu3-starter.gif,piplup.gif,plusle.gif,ponyta.gif,psyduck.gif,raichu.gif,raikou.gif,rattata.gif,rayquaza.gif,scorbunny.gif,scyther.gif,skitty.gif,slowpoke.gif,snorlax.gif,squirtle.gif,starmie.gif,sylveon.gif,teddiursa.gif,tepig.gif,togepi.gif,torchic.gif,torterra.gif,totodile.gif,turtwig.gif,typhlosion.gif,tyranitar.gif,umbreon.gif,vaporeon.gif,venomoth.gif,venonat.gif,venusaur.gif,vulpix.gif,weedle.gif,wigglytuff.gif,wobbuffet.gif,yamper.gif,zapdos.gif`;

//catch right clicks on the background
let clickdiv = document.getElementById("back-click");

//detects mouse movements
$("body").mousemove(function(e) {
	mloc.x = e.pageX;
	mloc.y = e.pageY;
});

$(document).bind("mousedown", function(e) {
	//if the document is clicked somewhere, close all context menus
	//if the clicked element is not the menu
	if ( !$(e.target).parents(".context").length > 0 ) {
		// Hide it
		$(".context").hide(100, function() {
			let thismenu = $('#background-context');
			thismenu.children("div").hide();
			thismenu.children(".menu-main").show();
		});
	}
});

//set default background video
AllBackgrounds.push(new VideoLayer("assets/videos/wall_blue.webm"));

//detect mobile and warn
window.onload = function() {
	/Mobi|Android/i.test(navigator.userAgent) && alert("WARNING: Quick Display is not intended for mobile devices.");
}

//keep track of old window reset
const oldres = {
	w: window.innerWidth,
	h: window.innerHeight
};

window.onresize = function() {
	for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
		Obj && Obj.resizeWindow(oldres.w, oldres.h);
	}
	oldres.w = window.innerWidth;
	oldres.h = window.innerHeight;
};



























/*
	------------------------------------
		OBJECT FUNCTIONS
	------------------------------------
*/


//object animation
let lastdelta = document.timeline.currentTime;
requestAnimationFrame(AnimationStep);

function AnimationStep(timestamp) {
	let delta = Math.floor(timestamp - lastdelta);
	if ( delta > 0 ) {
		lastdelta = timestamp;
		for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
			Obj && Obj.AnimateFrame(delta);
		}
	}
	requestAnimationFrame(AnimationStep);
}

//send click to all elements
clickdiv.addEventListener('click', function(event) {
	for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
		Obj && Obj.IsOnPage() && Obj.BackClick();
	}
});




























/*
	------------------------------------
		CONTEXT MENUS
	------------------------------------
*/

//adds the background context menu to the div right click
//then assigns actions for each context menu item


//attach the background context menu to click div
AddContextMenu(clickdiv, $("#background-context"));

//actions for background context menu
$("#background-context").on("click", "li", function() {
	let divs;
	let k;
	let l;
	let r;
	let s;
	let t;
	let thismenu = $('#background-context');
	//this is the triggered action name
	switch($(this).attr("data-action")) {

		//BACK TO MAIN MENU
		case "back":
			thismenu.children("div").hide(100);
			thismenu.children(".menu-main").show(100);
			break;

		//NEW ITEMS
		case "add":
			$(".context").hide(100);
			document.getElementById('file-input').click();
			break;
		case "sticky":
			$(".context").hide(100);
			AllObjects.push(new StickyNoteObj());
			//CreateSticky(prompt("Enter your text", "Sticky note contents"));
			break;
		case "draw":
			$(".context").hide(100);
			StartDrawing();
			break;
		case "emoji":
			$(".context").hide(100);
			//already handled by emoji picker event
			break;
		case "title":
			$(".context").hide(100);
			AllObjects.push(new TextObj());
			break;
		case "more":
			thismenu.children(".menu-main").toggle(100);
			thismenu.children(".menu-more").toggle(100);
			break;

		//MORE ITEMS
		case "clockd":
			$(".context").hide(100);
			AllObjects.push(new DigiClockObj());
			break;
		case "stopw":
			$(".context").hide(100);
			AllObjects.push(new StopWatchObj());
			break;
		case "timer":
			$(".context").hide(100);
			AllObjects.push(new TimerObj());
			break;
		case "dice":
			$(".context").hide(100);
			AllObjects.push(new DiceRollerObj());
			break;
		case "effects":
			thismenu.children(".menu-more").toggle(100);
			thismenu.children(".menu-effects").toggle(100);
			break;
		case "graphp":
			$(".context").hide(100);
			AllObjects.push(new GraphPaperObj());
			break;
		case "wshare":
			$(".context").hide(100);
			AllObjects.push(new WindowObj());
			break;
		case "camera":
			$(".context").hide(100);
			AllObjects.push(new CameraObj());
			break;
		case "pokem":
			$(".context").hide(100);
			r = prompt("Type part or all of a Pokémon's name", "Squirtle").toLowerCase();
			k = PokeList.indexOf(r);
			if ( k == -1 ) {
				alert(`No Pokémon gif matching "${r}" found ...`);
			} else {
				l = PokeList.indexOf(".gif", k);
				s = PokeList.slice(0, l + 4);
				k = s.lastIndexOf(",");
				s = s.slice(k + 1);
				AllObjects.push(new PokemonObj("assets/poke_gifs/" + s));
			}
			break;

		//EFFECTS
		case "backm":
			thismenu.children(".menu-more").toggle(100);
			thismenu.children(".menu-effects").toggle(100);
			break;
		case "snow":
			$(".context").hide(100);
			AllEffects.push(new SnowLayer());
			break;
		case "hearts":
			$(".context").hide(100);
			AllEffects.push(new HeartsLayer());
			break;
		case "shapes":
			$(".context").hide(100);
			AllEffects.push(new ShapesLayer());
			break;
		case "resete":
			$(".context").hide(100);
			ClearEffects();
			break;

		//BACKGROUND
		case "backmenu":
			thismenu.children(".menu-main").toggle(100);
			thismenu.children(".menu-backg").toggle(100);
			break;
		case "backg":
			$(".context").hide(100);
			document.getElementById('background-input').click();
			break;
		case "gradient":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new GradientLayer());
			break;
		case "videos":
			thismenu.children(".menu-videob").toggle(100);
			thismenu.children(".menu-backg").toggle(100);
			break;
		case "resetb":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_blue.webm"));
			break;

		//VIDEO BACKGROUNDS
		case "backb":
			thismenu.children(".menu-backg").toggle(100);
			thismenu.children(".menu-videob").toggle(100);
			break;
		case "vidpastel":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_pastels.webm"));
			break;
		case "videdu":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_edu.webm"));
			break;
		case "vidswirl":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_swirl.webm"));
			break;
		case "vidbokeh":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_green.webm"));
			break;
		case "vidsmiley":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_smiley.webm"));
			break;
		case "vidwave":
			$(".context").hide(100);
			ClearBackground();
			AllBackgrounds.push(new VideoLayer("assets/videos/wall_greenwave.webm"));
			break;

		//SEARCH
		case "searchmenu":
			thismenu.children(".menu-main").toggle(100);
			thismenu.children(".menu-search").toggle(100);
			break;
		case "ddg":
			$(".context").hide(100);
			s = prompt("Search DuckDuckGo for","");
			window.open(`https://duckduckgo.com/?q=${s}`,'Search','width=900,height=600');
			break;
		case "google":
			$(".context").hide(100);
			s = prompt("Search Google for","");
			window.open(`https://www.google.ca/search?q=${s}&udm=web`,'Search','width=900,height=600');
			break;
		case "yout":
			$(".context").hide(100);
			s = prompt("Search Youtube for","");
			window.open(`https://www.youtube.com/results?search_query=${s}`,'Search','width=900,height=600');
			break;
		case "maps":
			$(".context").hide(100);
			s = prompt("Search Google Maps for","");
			window.open(`https://www.google.com/maps/search/${s}`,'Search','width=900,height=600');
			break;
		case "giphy":
			$(".context").hide(100);
			s = prompt("Search Giphy for","");
			window.open(`https://giphy.com/search/${s}`,'Search','width=900,height=600');
			break;

		//SETTINGS
		case "settings":
			thismenu.children(".menu-main").toggle(100);
			thismenu.children(".menu-settings").toggle(100);
			break;
		case "show":
			$(".context").hide(100);
			ShowHidden();
			thismenu.children("div").hide();
			thismenu.children(".menu-main").show();
			break;
		case "page":
			$(".context").hide(100);
			$('#page-buttons').toggle();
			thismenu.children("div").hide();
			thismenu.children(".menu-main").show();
			break;
		case "grid":
			$(".context").hide(100);
			$(".grid-overlay").toggle();
			thismenu.children("div").hide();
			thismenu.children(".menu-main").show();
			break;
		case "blur":
			$(".context").hide(100);
			ToggleBlur();
			thismenu.children("div").hide();
			thismenu.children(".menu-main").show();
			break;
		case "reset":
			$(".context").hide(100);
			location.reload();
			break;
	}
});

//links an object to a specific context menu
//adapted from https://stackoverflow.com/a/20471268 by Francisco Presencia
function AddContextMenu(obj, menu) {
	obj.addEventListener('contextmenu', function(event) {
		event.preventDefault();
		// Show context menu
		$(menu).finish().toggle(100, function() {
			//don't allow menu to go partially off screen
			let Objs = $(".context");
			let box;
			let maxX, maxY;
			for ( let i = 0; i < Objs.length; i++ ) {
				//check that the box isn't outside the view window
				box = Objs[i].getBoundingClientRect();
				maxX = Math.round(window.innerWidth - box.width);
				maxY = Math.round(window.innerHeight - box.height);
				//adjust if needed
				if ( box.left > maxX ) {Objs[i].style.left = `${maxX}px`;}
				if ( box.top > maxY ) {Objs[i].style.top = `${maxY}px`;}
			}
		}).
		//location
		css({
			top: event.pageY + "px",
			left: event.pageX + "px",
		});
		//save mouse click location for item creation
		rcloc.x = event.pageX + "px";
		rcloc.y = event.pageY + "px";
	});
}

//creates a default object context menu
//handles the actions for all default menu items
//attaches it to specified element
//DEPRICATED!
//moveableobjects now handle creating their own context menu
//some legacy code hasn't been moved over yet
//avoid using this function in the future
function CreateDefaultContextMenu(elem) {
	let mymenu = document.getElementById("default-context").cloneNode(true);
	document.body.appendChild(mymenu);
	AddContextMenu(elem,mymenu);
	$(mymenu).on("click", "li", function() {
		let zi;
		let s;
		let b;
		//this is the triggered action name
		switch ( $(this).attr("data-action") ) {
			case "up":
				zi = $(elem).css('z-index');
				zi++;
				$(elem).css('z-index',zi);
				break;
			case "down":
				zi = $(elem).css('z-index');
				zi--;
				$(elem).css('z-index',zi);
				break;
			case "lock":
				if ( $(elem).draggable("option", "disabled") ) {
					this.innerHTML = `<span class="material-symbols-outlined">lock</span>Lock position`;
					$(elem).draggable("enable");
				} else {
					this.innerHTML = `<span class="material-symbols-outlined">lock_open_right</span>Allow moving`;
					$(elem).draggable("disable");
				}
				break;
			case "duplicate":
				let newitem = elem.cloneNode(true);
				document.body.appendChild(newitem);
				$(newitem).css({
					top: rcloc.y,
					left: rcloc.x,
				});
				$(newitem).draggable();
				CreateDefaultContextMenu(newitem);
				MakeObjScale(newitem);
				//set clone scale to old object scale
				s = elem.getBoundingClientRect().width / elem.offsetWidth;
				$(newitem).css('transform', `scale(${s})`);
				break;
			case "hide":
				$(elem).css('visibility','hidden');
				break;
			case "reset":
				$(elem).css('transform','scale(1)');
				break;
			case "delete":
				b = false;
				for ( let Obj of AllObjects ) {
					if ( Obj.div == elem ) {
						Obj.remove();
						b = true;
					}
				}
				!b && elem.remove();
				break;
		}
		$(".context").hide(100);
	});
	return mymenu;
}

//creates an empty context menu to be customized later
//attaches it to specified element
function CreateContextMenu(elem) {
	let mymenu = document.createElement("ul");
	mymenu.classList.add("context");
	document.body.appendChild(mymenu);
	AddContextMenu(elem,mymenu);
	//addons should now add li elements with AddContextItem()
	//and then use $(mymenu).on("click", "li", function() {}); and check $(this).attr("data-action")
	//for click actions
	return mymenu;
}

//adds a clickable item to a specific context menu
function AddContextItem(menu, action, text, bBefore) {
	let li = document.createElement("li");
	li.setAttribute('data-action', action+"");
	li.innerHTML = text;
	bBefore ? menu.insertBefore(li,menu.children[0]) : menu.appendChild(li);
	return li;
}
























/*
	------------------------------------
		EMOJIS
	------------------------------------
*/

//creates emojipicker
//sets up clicking and creating emoji on screen


let myPicker = new EmojiPicker({ container: '#emoj-menu' });

//handles emoji selector clicks
myPicker.on('emojiClick', (emoji) => {
	AllObjects.push(new EmojiObj(emoji.char));
});

myPicker.on("pickerOpen", function() {
	bEmojiPickerOpen = true;
});

myPicker.on("pickerClose", function() {
	bEmojiPickerOpen = false;
});




























/*
	------------------------------------
		PAGINATION
	------------------------------------
*/

//sets up click listen for page buttons


let pager = document.getElementById('page-buttons');

//page button actions
document.getElementById('pbPrev').addEventListener("click",watchButPrev);
document.getElementById('pbNext').addEventListener("click",watchButNext);

//set up page controls
MakeObjScale(pager);
$(pager).draggable();
AddContextMenu(pager,$("#page-context"));
//actions for pager context menu
$("#page-context").on("click", "li", function() {
	let p = $('#page-buttons');
	let zi = p.css('z-index');
	//this is the triggered action name
	switch ( $(this).attr("data-action") ) {
		case "up":
			zi++;
			p.css('z-index', zi);
			break;
		case "down":
			zi--;
			p.css('z-index', zi);
			break;
		case "lock":
			if ( p.draggable("option", "disabled") ) {
				this.innerHTML = `<span class="material-symbols-outlined">lock</span>Lock position`;
				p.draggable("enable");
			} else {
				this.innerHTML = `<span class="material-symbols-outlined">lock_open_right</span>Allow moving`;
				p.draggable("disable");
			}
			break;
		case "reset":
			p.css('transform', 'scale(1)');
			break;
		case "toggle":
			p.toggle();
			break;
	}
	$(".context").hide(100);
});

//handles moving elements according to pagination
function MovePage(dir) {
	if ( !pageIsChanging ) {
		pageIsChanging = true;
		for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
			Obj && Obj.HandleMove(dir);
		}
		setTimeout(resetTransition, 510);
	}
}

//reset the transition for setting left
//and reset page changing flag
function resetTransition() {
	pageIsChanging = false;
	for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
		Obj && Obj.resetTransition();
	}
}

//watches page button clicks
function watchButNext() {
	MovePage(1);
}

function watchButPrev() {
	MovePage(-1);
}
































/*
	------------------------------------
		PASTING
	------------------------------------
*/

//sets up paste listen for ctrl+v


//detects ctrl+v paste events
window.addEventListener("paste", (event) => { PasteV(event); });

//pastes data with Ctrl+V
//adapted from https://stackoverflow.com/a/15369753 by robintibor
function PasteV(event) {
	let items = ( event.clipboardData  || event.originalEvent.clipboardData ).items;
	let blob = null;
	//set creation location to mouse location
	rcloc.x = mloc.x;
	rcloc.y = mloc.y;
	for ( let i = 0; i < items.length; i++) {
		if ( items[i].type.indexOf("image") == 0 ) {
			blob = items[i].getAsFile();
			if ( blob != null ) {
				HandlePaste(blob);
			}
		} else if ( items[i].type.indexOf("text/plain") == 0 ) {
			items[i].getAsString(function(s) {
				HandleTextPaste(s);
			});
		}
	}
}

//pastes data from clipboard
//permission issue on firefox! TODO
async function PasteM() {
	try {
		const clipboardContents = await navigator.clipboard.read();
		for ( const item of clipboardContents ) {
			for ( const type of item.types ) {
				const blob = await item.getType(type);
				if ( blob != null ) {
					HandlePaste(blob);
				}
			}
		}
	} catch(error) {
		log(error.message);
	}
}

//pastes a blob
//usually image but can load text blob as well
function HandlePaste(blob) {
	var reader = new FileReader();
	if ( blob.type.indexOf("image") == 0 ) {
		reader.onload = function(event) {
			AllObjects.push(new ImageObj(event.target.result));
		};
		reader.readAsDataURL(blob);
	}
	else if ( blob.type.indexOf("text/plain") == 0 ) {
		reader.onload = function () {
				HandleTextPaste(reader.result);
			}
		reader.readAsText(blob);
	}
}

//handles text extracted from a copy/paste operation
function HandleTextPaste(string) {
	//check for line breaks
	if ( /\r?\n/g.test(string) ) {
		AllObjects.push(new NoteObj("Note", string));
	} else {
		AllObjects.push(new StickyNoteObj(string));
	}
}



























/*
	------------------------------------
		GENERAL
	------------------------------------
*/


//loads an array of files, and handles them according to type
function LoadObj(files) {
	for ( let m = 0; m < files.length; m++ ) {
		let file = files[m];
		let filesrc = URL.createObjectURL(file);
		if ( file.type.includes("javascript") ) {
			//scripts get loaded into the page with no need for visual
			LoadNewScript(filesrc);
		}
		else if ( file.type.includes("plain") ) {
			let reader = new FileReader();
			reader.onload = function () {
				AllObjects.push(new NoteObj(file.name.slice(0,-4), reader.result));
			}
			reader.readAsText(file);
		} else if ( file.type.includes("image") ) {
			AllObjects.push(new ImageObj(filesrc));
		} else if ( file.type.includes("video") ) {
			AllObjects.push(new VideoObj(filesrc));
		} else {
			//create the draggable div outer
			let mydiv = CreateNewObj();
			//attach the default context menu
			let mymenu = CreateDefaultContextMenu(mydiv);
			if ( file.type.includes("html") ) {
				//load html code draggable
				CreateNewHMTLObj(file,mydiv);
			}
		}
	}
}

//attempt to load javascript from file
function LoadNewScript(src) {
	(async () => {
		await import(src).catch((error) => log('Loading ' + src + ' failed: ' + error));
	})();
}

//loads a new background video or image from file picker
function SetBackground(src, bVid) {
	ClearBackground();
	if ( bVid ) {
		AllBackgrounds.push(new VideoLayer(src));
	} else {
		AllBackgrounds.push(new ImageLayer(src));
	}
}

//creates an html div containing all the contents of the file
function CreateNewHMTLObj (file,div) {
	let container = document.createElement("div");
	div.appendChild(container);
	let reader = new FileReader();
	reader.onload = function () {
		container.innerHTML = reader.result;
	}
	reader.readAsText(file);
	return container;
}

//changes blur setting
function ToggleBlur() {
	let r = $(":root").css("--sb-blur");
	let s = r ==  "blur(12px)" ? "blur(0)" : "blur(12px)";
	$(":root").css("--sb-blur", s);
}

//show hidden objects on current page
function ShowHidden() {
	for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
		Obj && Obj.IsOnPage() && Obj.div && $(Obj.div).css('visibility', 'visible');
	}
}

//loads a script image or video and sets it as the background
//wallpaper scripts won't show up here unless they have mjs extension
function LoadBackground (file) {
	let filesrc = URL.createObjectURL(file);
	file.type.includes("javascript") ? LoadNewScript(filesrc) : SetBackground(filesrc, file.type.includes("video"));
}

function MakeObjScale (obj) {
	$(obj).css('transform','scale(1)');
	obj.addEventListener('wheel',function(event) {
		event.preventDefault();
		let dir = event.deltaY < 0 ? 1 : -1;
		let scale = this.getBoundingClientRect().width / this.offsetWidth;
		scale += dir * 0.1;
		scale = Math.max(0.1, Math.min(5, scale));
		$(this).css('transform', `scale(${scale})`);
	});
}

//creates a draggable scalable div object
//good for wrapping anything visible that can be manipulated
//TODO: make this a class object
function CreateNewObj() {
	let div = document.createElement("div");
	div.classList.add("object-div");
	MakeObjScale(div);
	document.body.appendChild(div);
	//set location to where the mouse was last right clicked
	$(div).css({
		top: rcloc.y,
		left: rcloc.x,
	});
	$(div).draggable();
	return div;
}

//creates a draggable ui object
//good for controls
function CreateNewUI() {
	let div = CreateNewObj();
	div.classList.add("ui-div");
	return div;
}

//empty out the list of backgrounds
function ClearBackground() {
	while ( AllBackgrounds.length > 0 ) {
		AllBackgrounds[AllBackgrounds.length - 1].remove();
	}
}

//empty out the effects
function ClearEffects() {
	while ( AllEffects.length > 0 ) {
		AllEffects[AllEffects.length - 1].remove();
	}
}

//adds a background div, above the video and below canvas layer
function CreateBackgroundLayer () {
	let div = document.createElement("div");
	div.classList.add("background-overlay")
	document.body.appendChild(div);
	return div;
}

//adds a foreground div, above everything and not clickable
//foreground layers will move with pagination
function CreateForegroundLayer () {
	let div = document.createElement("div");
	div.classList.add("foreground-overlay")
	document.body.appendChild(div);
	return div;
}

//looks for drawing on the current page and enables if found
function StartDrawing() {
	let found = false;
	for ( let Obj of AllObjects.concat(AllBackgrounds).concat(AllEffects) ) {
		if ( Obj && Obj instanceof DrawingObj && Obj.IsOnPage() ) {
			found = true;
			Obj.buttonbrush.click();
		}
	}
	!found && AllObjects.push(new DrawingObj());
}

























/*
	------------------------------------
		UTILITY
	------------------------------------
*/


//adapted from https://stackoverflow.com/a/58426404
//posted by Crashalot, modified by community.
//originally from https://css-tricks.com/converting-color-spaces-in-javascript/
function RGBToHSL(color) {
	// Make r, g, and b fractions of 1
	let r = color.r / 255;
	let g = color.g / 255;
	let b = color.b / 255;

	// Find greatest and smallest channel values
	let cmin = Math.min(r, g, b),
		cmax = Math.max(r, g, b),
		delta = cmax - cmin,
		h = 0,
		s = 0,
		l = 0;

	// Calculate hue
	// No difference
	if ( delta === 0 )
		h = 0;
	// Red is max
	else if ( cmax === r )
		h = ( ( g - b ) / delta ) % 6;
	// Green is max
	else if ( cmax === g )
		h = ( b - r ) / delta + 2;
	// Blue is max
	else
		h = ( r - g ) / delta + 4;

	h = Math.round(h * 60);

	// Make negative hues positive behind 360°
	if ( h < 0 )
		h += 360;

	// Calculate lightness
	l = ( cmax + cmin ) / 2;

	// Calculate saturation
	s = delta === 0 ? 0 : delta / ( 1 - Math.abs( 2 * l - 1 ) );

	// Multiply l and s by 100
	s = +( s * 100 ).toFixed(1);
	l = +( l * 100 ).toFixed(1);

	color.h = h;
	color.s = s;
	color.l = l;
}
