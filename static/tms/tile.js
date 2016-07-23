/**********************************************************

    Organization    :Asymptopia Software | Software@theLimit

    Website         :www.asymptopia.org

    Author          :Charles B. Cosse

    Email           :ccosse@asymptopia.org

    Copyright       :(C) 2006-2014 Asymptopia Software

    License         :GPLv3

***********************************************************/
var mkTile=function(dtype,plyridx){

	uchar="";
	ukey="";
	which="";
	pts="";

	surf=document.createElement("div");

	if(plyridx==1){
		surf.className="player1";
		//log("player1");
	}
	else if(plyridx==2){
		surf.className="player2";
		//log("player2");
	}
	else{
		//log("unknown plyridx: "+plyridx);
	}

	surf.draggable=true;
	surf.style.width=S-2;
	surf.style.height=S-2;
	surf.align="center";

	var dSdf=0.99;
	var dS=window.S-35;
	var df=dS/dSdf;
	//window.S+=parseInt(dS);
	surf.style.fontSize=parseInt(25.+df)+"pt";

	surf.style.verticalAlign="center";
	if(dtype=="NUMBER"){
		var nidx=Math.floor(Math.random()*window.MAX_NUMS[window.LEVEL-1]);
		uchar=window.NUMBERS[nidx]["uchar"];
		ukey=window.NUMBERS[nidx]["ukey"];
		which=window.NUMBERS[nidx]["name"];
		pts=window.NUMBERS[nidx]["pts"];
		if(window.USER_AGENT.indexOf("Firefox")>-1 && window.OSNAME!="Windows"){
			surf.innerHTML="<div style='width:100%;height:3px;'></div>"+uchar;
		}
		else
			surf.innerHTML=uchar;

	}
	else if(dtype=="OPERATOR"){
		var oidx=Math.floor((Math.random()*window.OPERATORS[window.LEVEL-1].length));
		uchar=window.OPERATORS[window.LEVEL-1][oidx]["uchar"];
		ukey=window.OPERATORS[window.LEVEL-1][oidx]["ukey"];
		which=window.OPERATORS[window.LEVEL-1][oidx]["name"];
		pts=window.OPERATORS[window.LEVEL-1][oidx]["pts"];
		if(window.USER_AGENT.indexOf("Firefox")>-1 && window.OSNAME!="Windows"){
			surf.innerHTML="<div style='width:100%;height:3px;'></div>"+uchar;
		}
		else
			surf.innerHTML=uchar;
	}
	else{
		uchar=window.EQUAL;
		ukey="=";
		which="equal";
		pts=window.EQUAL_PTS;

		if(window.USER_AGENT.indexOf("Firefox")>-1 && window.OSNAME!="Windows"){
			surf.innerHTML="<div style='width:100%;height:3px;'></div>"+uchar;
		}
		else
			surf.innerHTML=uchar;
	}
	rand=Math.random();
	//surf.id=plyridx+"_"+dtype+"_"+which+"_"+uchar+"_"+rand;
	pyld={'plyridx':plyridx,'dtype':dtype,'which':which,'name':which,'uchar':uchar,'ukey':ukey,'pts':pts,'random':rand};
	//surf.title=JSON.stringify(pyld);
	surf.id=JSON.stringify(pyld);

	//points label in lower right corner:
	subscript=document.createElement("div");
	subscript.className="subscript";
	subscript.innerHTML=pts;
	subscript.style.position="relative";
	subscript.style.width="20px";
	subscript.style.top=-6;//window.SUBSCRIPT_TOP;
	subscript.style.left=window.SUBSCRIPT_LEFT;
	subscript.style.textAlign="right";
	surf.appendChild(subscript);

	//DRAG LISTENER
	if(navigator.appName=="Microsoft Internet Explorer")
		surf.attachEvent("dragstart",window.THE_TMS_INSTANCE.drag);
	else
		surf.addEventListener("dragstart",window.THE_TMS_INSTANCE.drag,false);

	//GRAB LISTENER
	if(navigator.appName=="Microsoft Internet Explorer")
		surf.attachEvent("mousedown",window.THE_TMS_INSTANCE.mouse_down);
	else{
		surf.addEventListener("mousedown",window.THE_TMS_INSTANCE.mouse_down,false);
		surf.addEventListener("taphold",window.THE_TMS_INSTANCE.mouse_down,false);

	}
	return surf;
}
