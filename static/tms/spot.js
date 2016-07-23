/**********************************************************

    Organization    :Asymptopia Software | Software@theLimit

    Website         :www.asymptopia.org

    Author          :Charles B. Cosse

    Email           :ccosse@asymptopia.org

    Copyright       :(C) 2006-2014 Asymptopia Software

    License         :All Rights Reserved

***********************************************************/
var Spot=function(B,S,ridx,cidx){
	
	var me={};
	me.B=B;
	me.S=S;
	me.m=ridx;
	me.n=cidx;
	//log("Spot: "+me.m+" "+me.n);
	me.occupied=false;
	me.locked=false;
	me.guest=null;
	surf=document.createElement("div");
	surf.className="spot";
	surf.draggable=false;
	surf.style.border="2px solid";
	surf.style.borderColor="lightblue";//"#4075AA";
	pyld={"board_num":B,"type":"SPOT","ridx":ridx,"cidx":cidx};
	surf.id=JSON.stringify(pyld);//me.B+"_SPOT_"+ridx+"_"+cidx;
	//surf.title=JSON.stringify(pyld);
	surf.style.width=me.S;
	surf.style.height=me.S;
	surf.align="center";
	
	me.surf=surf;
	
	me.identify=function(){
		msg="IDENTIFY: SPOT "+me.m+" "+me.n;
		log(msg);
	}
	me.lock=function(){
		me.locked=true;
		//if(me.guest)me.guest.style.color="red";
		//me.surf.style.border="2px solid";
		//me.surf.style.borderColor="red";
	}
	me.take_guest=function(t){
		me.occupied=true;
		me.guest=t;
		me.surf.appendChild(t);
	}
	me.untake_guest=function(){
		
		me.occupied=false;
		me.locked=false;
		me.guest=null;
		
		try{
			me.surf.removeChild(me.surf.firstChild);
		}
		catch(err){
			//console.log(err);
		}
		
		//if tile dragged-away then me.surf already childless
		
		//me.surf.style.border="1px solid";
		//me.surf.style.borderColor="white";
		
		
	}
	me.render=function(){
		return;
		var c="purple";
		if(me.guest!=null)c="green";
		else if(me.occupied)c="orange";
		else if(me.locked)c="red";
		me.surf.style.borderColor=c;
		if(me.occupied==false){
			me.surf.parentNode.addEventListener("drop",window.THE_TMS_INSTANCE.drop);
			me.surf.parentNode.addEventListener("dragover",window.THE_TMS_INSTANCE.allow_drop);
		}
	}
	return me;
}
