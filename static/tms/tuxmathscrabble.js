/**********************************************************

    Organization    :Asymptopia Software | Software@theLimit

    Website         :www.asymptopia.org

    Author          :Charles B. Cosse

    Email           :ccosse@asymptopia.org

    Copyright       :(C) 2006-2014 Asymptopia Software

    License         :GPLv3

***********************************************************/
var TuxMathScrabble=function(){
	me={};
	var submission=new Array();
	var trays=new Array();
	var players=new Array();
	var actor_names=["Tux2D","LittleTux2D"];
	var actor_x0s=window.ACTOR_X0S;
	var actor_y0s=window.ACTOR_Y0S;
	
	for(var idx=0;idx<2;idx++){
		
		trays.push(new Board(idx+1,window.S,1,window.NN+window.NO+window.NE));
		
		var robot=false;
		var player_name="robot";
		
		if(idx==0){
			if(window.PLAYER1=="robot")robot=true;
			else player_name=window.PLAYER1;
		}
		else if(idx==1){
			if(window.PLAYER2=="robot")robot=true;
			else player_name=window.PLAYER2;
		}
		
		players.push(new Player(1,actor_x0s[idx],actor_y0s[idx],actor_names[idx],trays[idx],robot,player_name));
	
	}
	board=new Board(0,window.S,window.NR,window.NC);
	
	var md=document.getElementById("main_div");
	var bd=document.getElementById("background_div");
	
	md.appendChild(trays[0].container_table);//3x w/c[1].style.align=center
	
	bd.appendChild(players[0].actor.div);
	
	md.appendChild(board.table);
	
	md.appendChild(trays[1].container_table);
	bd.appendChild(players[1].actor.div);
	
	me.queue=[];
	me.qid=0;
	me.board=board;
	me.trays=trays;
	me.players=players;
	window.PLAYERS=players;
	me.submission=submission;
	
	//me.soundEfx=new Audio("/static/tms/secosmic_lo.wav");
	//me.soundEfx.play();
	
	me.solver=new TMSSolver(me.board);
	
	me.validator=new Validator(me.board);
	
	me.finish=function(){
		//alert(window.CONGRATULATIONS);
		post_data_object={"action":"collect","plugin":"Tux Math Scrabble","assignment_id":window.ASSIGNMENT_ID,"credits":window.CREDITS};
		f=document.forms["tms_form"];
		
		pyld=document.createElement("input");
		pyld.id="pyld";
		pyld.name="pyld";
		pyld.type="hidden";
		pyld.value=JSON.stringify(post_data_object);
		
		f.appendChild(pyld);
		rval=confirm(window.CONGRATULATIONS+"! Press OK to collect credits or Cancel to continue playing (disabled in this instance)");
		rval=false;
		if(rval)
			f.submit();
		else{;}
	
	}
	
	me.throwCB=function(e){
		
		log("throwing back submission of length: "+me.submission.length);
		
		for(var idx=0;idx<me.submission.length;idx++){
			try{
				
				s=me.submission[idx];
				
				log("1 throw back: "+s['surf_id']);
				log("2 throw back: "+JSON.parse(s['surf_id'])['ukey']);
				document.getElementById(s['last_spot_id']).appendChild(document.getElementById(s['surf_id']));
				
				board_num=JSON.parse(s['last_spot_id'])['board_num'];//window.PLAYER_IDX+1;//NEED:lock elsewhere during opponnent's turn
				me.trays[board_num-1].set_occupied(s['last_spot_id']);
				
				
			}
			catch(e){log("throwCB: "+e);}
		}
		
		if(window.PLAYER_IDX==0)
			me.trays[0].set_all_occupied();
		else if(window.PLAYER_IDX==1)
			me.trays[1].set_all_occupied();
		
		me.submission=new Array();
	}
	me.commitCB=function(ev){
		//log_reset();
		var rval=null;
		try{
			log("calling validate with len="+me.submission.length);
			rval=me.validator.validate_submission(me.submission);
		}
		catch(err){log("validation error: "+err);me.throwCB();}
		
		if(!rval){
			log("validator says NO");
			me.throwCB(null);
			return;
		}
		else{

			///////////////////////////////
			////POST-MOVE ANIMATION
			///////////////////////////////
			if(window.CL)console.log("@POST-MOVE-ANIMATION ADDING GoStageR");
			//me.add_anim("Celebrate");
			me.add_anim("GoStageR");
			me.add_anim("Default");
			//me.add_anim("Taunt");
			
			me.players[window.PLAYER_IDX].score+=me.validator.score;
			var last_spot_ids=me.board.commit_submission(me.submission);
			for(var idx=0;idx<last_spot_ids.length;idx++){
				
				//log("last_spot_ids="+JSON.stringify(last_spot_ids));
				try{
					plyridx=parseInt(JSON.parse(last_spot_ids[idx])['board_num']-1);
					me.trays[plyridx].untake(last_spot_ids[idx]);
				
				}//this would allow p1,p2 to submit using ea others' tiles;alteernative=window.PLAYER_IDX ... then need catch
				catch(err){log("untake error: "+err);}
			}
			me.submission=new Array();//prevent resubmit!

			me.render_scores();
			me.board.increment_num_commited();

			//me.drawCB();
			if(window.PLAYER_IDX==1)
				me.trays[0].draw_tiles(1);
			else
				me.trays[1].draw_tiles(2);
			
			me.increment_player_idx();

		}
		me.set_indicator();
	}
	me.logResetCB=function(e){
		log_reset();
	}
	me.resetCB=function(e){
		
		window.MANEUVER_IN_PROGRESS=false;
		
		me.queue=[];
		
		window.AMSTUCK=0;
		document.getElementById('finishB').disabled=true;
		document.getElementById('collect_button_div').style.visibility="hidden";
		
		if(window.CL)console.log("resetCB");
		log_reset();
		
		me.board.reset();
		
		me.exchangeCB(null);
		window.PLAYER_IDX=0;
		for(var pidx=0;pidx<2;pidx++){
			window.PLAYERS[pidx].score=0;
			window.PLAYERS[pidx].actor.reloc();
		}
		
		me.render_scores();
		
		me.set_indicator();
		
		window.MANEUVER_IN_PROGRESS=false;
		
		$("#bg").trigger("create")
		
	}
	me.drawCB=function(e){
		log("drawCB");
		for(var idx=0;idx<2;idx++){
			me.trays[idx].draw_tiles(idx+1);
		}
	}
	me.exchangeCB=function(e){
		
		for(var idx=0;idx<2;idx++){
			me.trays[idx].dump_tiles();
		}
		me.drawCB(null);
	}
	me.exchange=function(){
		me.throwCB(null);
		me.trays[window.PLAYER_IDX].dump_tiles();
		me.drawCB(null);
		me.add_anim("GoStageR");
		me.increment_player_idx();
		me.set_indicator();
	}
	me.increment_player_idx=function(){
		window.PLAYER_IDX+=1;
		if(window.PLAYER_IDX>1)window.PLAYER_IDX=0;
		me.set_indicator();
	}
	me.start=function(){
		
		me.board.show_occupied();
		
		me.board.fade_off();
		
		//show demo aviso primero
		var xc=document.getElementById("background_div").getBoundingClientRect().width/2.;
		var yc=document.getElementById("background_div").getBoundingClientRect().height/2.;
		var msg=['D','e','m','o',' ','M','o','d','e',];
		
		var surfs=new Array();
		var clones=new Array();
		window.CLONES=clones;
		var container_surf=document.createElement("div");
		container_surf.style.align="center";
		container_surf.style.visibility="visible";
		window.CONTAINER_SURF=container_surf;
		
		var clone_container_surf=document.createElement("div");
		clone_container_surf.style.align="center";
		clone_container_surf.style.visibility="visible";
		
		var surfs_table=document.createElement("table");
		sr=surfs_table.insertRow(-1);
		
		for(var midx=0;midx<msg.length;midx++){
			surf=document.createElement("div");
			//surf.style.background="green";
			surf.style.opacity=0.;
			surf.innerHTML="<span style='text-shadow:none;font-family:Mickey;font-size:40pt;color:yellow;'>"+msg[midx]+"</span>";
			sr.insertCell(-1).appendChild(surf);
			
			clone=document.createElement("div");
			clone.innerHTML=surf.innerHTML;
			clone.style.opacity=0.0;
			
			clones.push(clone);
			surfs.push(surf);
			
		}
		container_surf.appendChild(surfs_table);
		container_surf.id="container_surf";
		
		w_cs=container_surf.getBoundingClientRect().width;
		h_cs=container_surf.getBoundingClientRect().height;
		
		container_surf.style.position="absolute";
		//container_surf.style.background="red";
		container_surf.style.left=xc-300;
		container_surf.style.top=yc-100;
		document.getElementById("main_div").appendChild(container_surf);
		
		xr=surfs_table.insertRow(-1);
		xc=xr.insertCell(-1);
		xc.colSpan="10";
		//xc.align="center";
		xc.style.textShadow="none";
		xc.style.color="white";
		//xc.style.fontSize="20pt";
		var xd=document.createElement("div");
		xd.style.opacity=0.0;
		xd.innerHTML="<center>use star-button to change modes</center>"
		xd.innerHTML+="<center>utilizar-bot&atilde;o estrela para changuse bot&atilde;o estrela para alterar os modos modese</center>";
		xd.innerHTML+="<center>utiliser &eacute;toile bouton pour changuse &eacute;toile bouton pour changer de mode modese</center>";
		xd.innerHTML+="<center>utilizar star-bot&oacute;n para changuse estrella bot&oacute;n para cambiar los modos modese</center>";
		xd.innerHTML+="<center>benutzen Sterne-Taste, um Sterntaste changuse zu modese Modi &auml;ndern</center>";
		xc.appendChild(xd);
		
		
		var num_animations_complete=0;
		var num_animations_total=clones.length;
		
		$(xd).animate({opacity:1.0},1700,function(){});
		
		for(var cidx=0;cidx<clones.length;cidx++){
			
			document.getElementById("main_div").appendChild(window.CLONES[cidx]);
			window.CLONES[cidx].style.position="absolute";
			window.CLONES[cidx].style.left=surfs[cidx].getBoundingClientRect().left;
			window.CLONES[cidx].style.top=surfs[cidx].getBoundingClientRect().top;
			
			$(window.CLONES[cidx]).animate({opacity:1.0},1700,function(){
				num_animations_complete++;
				if(num_animations_complete==num_animations_total){
					if(window.CL)console.log("reparenting ...");
					
					window.setTimeout(me.start2,2000);
					
				}
				else{
					if(window.CL)console.log("not ready: "+num_animations_complete);
				}
			});
		}
	}
	me.start2=function(){
		var xc=document.getElementById("background_div").getBoundingClientRect().width/2.;
		var yc=document.getElementById("background_div").getBoundingClientRect().height/2.;
		var num_animations_complete=0;
		var num_animations_total=window.CLONES.length;
		for(var cidx=0;cidx<window.CLONES.length;cidx++){
			
			var xdest=(1.-2.*Math.random())*xc;
			xdest_str="+="+xdest+"px";
			if(xdest<0)xdest_str="-="+Math.abs(xdest)+"px";
			if(window.CL)console.log(xdest_str);
			
			var ydest=(1.-2.*Math.random())*yc;
			ydest_str="+="+ydest+"px";
			if(ydest<0)ydest_str="-="+Math.abs(ydest)+"px";
			if(window.CL)console.log(ydest_str);
			
			$(window.CONTAINER_SURF).animate({opacity:0.0},3000);
			
			$(window.CLONES[cidx]).animate({top:"-=250px",opacity:0.0},3000,function(){
				num_animations_complete++;
				if(num_animations_complete==num_animations_total){
					if(window.CL)console.log("reparenting ...");
					document.getElementById("main_div").removeChild(document.getElementById("container_surf"));
					me.start3();
				}
				else{
					if(window.CL)console.log("not ready: "+num_animations_complete);
				}
			});
		
		}
	}
	me.start3=function(){
		
		for(var cidx=0;cidx<window.CLONES.length;cidx++)
			document.getElementById("main_div").removeChild(window.CLONES[cidx]);
		
		me.board.show_occupied();
		
		me.board.fade_on();
		
		window.RUNNING=true;
		window.setTimeout(window.THE_TMS_INSTANCE.moveCB,2000);
		
	}
	me.stop=function(){
		window.RUNNING=false;
	}
	me.set_indicator=function(){
		if(window.CL)console.log(window.PLAYER1+", "+window.PLAYER2);
		ids=[
			['_b10','_b11','_b12'],
			['_b20','_b21','_b22',]
		];
		
		var viz="hidden";
		for(var idx=0;idx<2;idx++){//set the indicator
			var rid="br"+(idx+1);
			//if(window.CL)console.log("setting ROW"+rid+" to "+viz);
			document.getElementById(rid).style.visibility=viz;
			
			for(var cidx=0;cidx<ids[idx].length;cidx++){
				bid=ids[idx][cidx];
				//if(window.CL)console.log("setting BUTTON"+bid+" to "+viz);
				document.getElementById(bid).style.visibility=viz;
			}
		}
		
		viz="visible";
		var rid="br"+(window.PLAYER_IDX+1);
		//if(window.CL)console.log("setting ROW "+rid+" to "+viz);
		document.getElementById(rid).style.visibility=viz;
		
		for(var idx=0;idx<2;idx++){//set the indicator
			
			if(window.PLAYER_IDX!=idx)continue;
			
			if(window.CL)console.log("toggling row for PLAYER_IDX="+window.PLAYER_IDX);
			var rid="br"+(idx+1);
			//if(window.CL)console.log("setting ROW"+rid+" to "+viz);
			document.getElementById(rid).style.visibility=viz;
			
			bid=ids[idx][0]
			//if(window.CL)console.log("setting 0th "+bid+" to "+viz);
			document.getElementById(bid).style.visibility=viz;
			
			try{document.getElementById(bid).removeEventListener("click",window.THE_TMS_INSTANCE.commitCB);}
			catch(e){if(window.CL)console.log("exception removing commitCB");}
			
			try{document.getElementById(bid).removeEventListener("click",window.THE_TMS_INSTANCE.moveCB);}
			catch(e){if(window.CL)console.log("exception removing moveCB");}
			
			if(window.MODE==0){
				if(window.CL)console.log("not adding any callback");
			}
			else if(window.PLAYER_IDX==0){
				if(window.PLAYER1=="robot"){
					if(window.CL)console.log("adding moveCB");
					document.getElementById(bid).addEventListener("click",window.THE_TMS_INSTANCE.moveCB);
				}
				else{
					if(window.CL)console.log("adding commitCB");
					document.getElementById(bid).addEventListener("click",window.THE_TMS_INSTANCE.commitCB);
				}
			}
			else if(window.PLAYER_IDX==1){
				if(window.PLAYER2=="robot"){
					if(window.CL)console.log("adding moveCB");
					document.getElementById(bid).addEventListener("click",window.THE_TMS_INSTANCE.moveCB);
				}
				else{
					if(window.CL)console.log("adding commitCB");
					document.getElementById(bid).addEventListener("click",window.THE_TMS_INSTANCE.commitCB);
				}
			}
			
			if(window.CL)console.log("toggling individual buttons for PLAYER_IDX="+window.PLAYER_IDX);
			for(var cidx=1;cidx<ids[idx].length;cidx++){
				bid=ids[idx][cidx];
				if(window.CL)console.log("setting BUTTON"+bid+" to "+viz);
				if(false){;}
				else if(idx==0 && window.PLAYER1!="robot")document.getElementById(bid).style.visibility=viz;
				else if(idx==1 && window.PLAYER2!="robot")document.getElementById(bid).style.visibility=viz;
			}
		}
		
	}
	
	me.render_scores=function(){
		
		d=document.getElementById("scores_menu")
		d.innerHTML="";
		d.className="ui-btn ui-btn-inline ui-mini ui-corner-all";
		

////////PLAYERS
		
		d1=document.createElement("div");
		//d1.style.background="blue";
		var modes=["Robot-Robot","Robot-Human","Human-Robot","Human-Human"];
		d1.innerHTML="";
		d1.innerHTML+="<span>MODE:  "+window.MODE+"<br>"+modes[window.MODE]+"</span>";
		d1.innerHTML+="<br><span>"+window.THE_TMS_INSTANCE.players[0].player_name+" 1:  "+me.players[0].score+"</span>";
		d1.innerHTML+="<br><span>"+window.THE_TMS_INSTANCE.players[1].player_name+" 2:  "+me.players[1].score+"</span>";
		d1.innerHTML+="<hline>";
		d.appendChild(d1);
		
		
////////SETTINGS
		d1=document.createElement("div");
		d1.innerHTML="<span>Level:  "+window.LEVEL+"</span>";
		d.appendChild(d1);
		
		d1=document.createElement("div");
		d1.innerHTML="<span>Goal:  "+window.THRESHOLD+"</span>";
		d.appendChild(d1);
		
		d1=document.createElement("div");
		d1.innerHTML="<span>TuxFactor:  "+window.TUXFACTOR+"</span>";
		d.appendChild(d1);
		
//////////Window W,H:
		//if(window.CL){
			d1=document.createElement("div");
			d1.id="WidthHeightInfo";
			d1.innerHTML="<span>W,H:  "+window.innerWidth+", "+window.innerHeight+"</span>";
			d.appendChild(d1);
		//}		
		
		if(window.MODE>-1){
			finishB=document.createElement("input");
			finishB.type="button";
			finishB.id='finishB';
			finishB.value=window.CREDITS;
			finishB.text=window.CREDITS;
			finishB.className="ui-btn ui-btn-inline ui-mini ui-corner-all";
			finishB.setAttribute("data-icon","star");
			finishB.setAttribute("data-mini","true");
			
			d=document.getElementById("collect_button_div");
			d.innerHTML="";
			d.className="ui-btn ui-btn-inline ui-mini ui-corner-all";
			d.tooltip="Congratulations! Click to collect credits";
			d.style.background="gold";
			d.style.opacity=1.0;
			d.style.visibility="hidden";
			d.disabled=true;
			if(me.players[window.PLAYER_IDX].score >= window.THRESHOLD){
				
				d.style.opacity=1.;
				d.disabled=false;
				d.style.visibility="visible";
				if(me.players[window.PLAYER_IDX].player_name != "guest"){
					finishB.addEventListener("click",me.finish,false);
				}
				else{
					finishB.addEventListener("click",me.autoteach_feature,false);
					
				}
				
			}
			d.appendChild(finishB);
		}
		
		$('#bg').trigger('create');
	}
	me.autoteach_feature=function(e){
		confirm("This is an AutoTeach feature: www.autoteach.net");
	}
	me.moveCB=function(e){
		
		if(window.CL)console.log("@moveCB");
		if(window.CL && e!=null)console.log(e);
		
		log_reset();
		me.render_scores();
		
		if(window.AMSTUCK==0){
			if(window.CL)console.log("@moveCB ADDING GoStageL");
			me.add_anim("GoStageL");
			if(window.CL)console.log("@moveCB ADDING Default with CB=me.moveCB2");
			me.add_anim("Default","me.moveCB2()");
		}
		else{
			if(window.CL)console.log("AMSTUCK="+window.AMSTUCK+" so calling moveCB2 direct");
			me.moveCB2();
		}
	}
	me.moveCB2=function(e){	
		
		if(window.CL)console.log("@moveCB2");
		
		me.take_turn();
		me.board.show_occupied();
		
		me.render_scores();
		me.set_indicator();
		
		if(window.AMSTUCK>3){
			if(window.CL)console.log("restarting");
			me.stop();
			me.resetCB();
			me.start();
		}
		else if(window.MODE==0 && window.RUNNING==true){
		  if(window.CL)console.log("Timeout will call moveCB in t=8.5s");
		  window.setTimeout(me.moveCB,8500);
		}
		me.board.show_occupied();
	}
	me.take_turn=function(){
		
		if(window.CL)console.log("@take_turn");
		
		timer=window.TIMER;
		timer.reset();
		
		me.submission=new Array();
		
		if(me.players[window.PLAYER_IDX].robot){
			
			var rlist=me.solver.get_rlist(me.trays[window.PLAYER_IDX]);
			
			if(window.CL)console.log("tms rlist: "+JSON.stringify(rlist));
			
			var tmp_spots=new Array();
			var tmp_tiles=new Array();
			var dtmp_tiles=new Array();
			
			var num_animations_complete=0;
			var num_animations_total=0;
			
			if(rlist){
				
				for(var ridx=0;ridx<rlist.length;ridx++){
					
					num_animations_total++;
					
					var ukey=rlist[ridx][0];
					var tm=rlist[ridx][1];
					var tn=rlist[ridx][2];
					
					var txy0 = me.trays[window.PLAYER_IDX].get_position(ukey);
					var tx0 = txy0.left;
					var ty0 = txy0.top;
					
					var s=me.board.get_spot(tm,tn);
					tmp_spots.push(s);
					
					var t=me.trays[window.PLAYER_IDX].get_tile(ukey);
					tmp_tiles.push(t);
					t.style.visibility="hidden";
					s.take_guest(t);
					
					var txy1=t.getBoundingClientRect();
					var tx1=txy1.left;
					var ty1=txy1.top;
					
					var dx=tx1-tx0;
					var dy=ty1-ty0;
					
					var dxstr="+="+Math.abs(dx)+"px";
					if(dx<0)dxstr="-="+Math.abs(dx)+"px";
					var dystr="+="+Math.abs(dy)+"px";
					if(dy<0)dystr="-="+Math.abs(dy)+"px";
					if(window.PLAYER_IDX==1){
						dy=ty0-ty1;
						dystr="-="+Math.abs(dy)+"px";
					}
					
					t.draggable=false;
					s.occupied.true;
					s.lock();
					s.surf.parentNode.removeEventListener("drop",window.THE_TMS_INSTANCE.drop);
					s.surf.parentNode.removeEventListener("dragover",window.THE_TMS_INSTANCE.allow_drop);
					me.board.increment_num_commited();
					
					var dtmp=document.createElement("div");
					dtmp.className="player"+(window.PLAYER_IDX+1);
					dtmp.innerHTML=t.innerHTML;//Nice!does complete clone of multiple programatically-added children ... i'm surprised.
					dtmp.style.width=t.style.width;
					dtmp.style.height=t.style.height;
					dtmp.style.opacity=0.3;
					if(false){
						dtmp.style.color="red";
						dtmp.style.background="#1d1d1d";
					}
					dtmp_tiles.push(dtmp);
					
					document.getElementById("main_div").appendChild(dtmp_tiles[ridx]);
					dtmp.style.position="absolute";
					dtmp.style.left=tx0;
					dtmp.style.top=ty0;
					
					$(dtmp).animate({opacity:0.8,top:dystr,left:dxstr},(ridx+1)*600,function(){
						
						num_animations_complete++;
						
						if(num_animations_complete==num_animations_total){
							if(window.CL)console.log("reparenting ...");
							for(var sidx=0;sidx<tmp_tiles.length;sidx++){
								tmp_tiles[sidx].style.visibility="visible";
								//tmp_tiles[sidx].parentNode.style.opacity=1.0;
								dtmp_tiles[sidx].style.visibility="hidden";
								
							}
							if(window.CL)console.log("calling take_turnCB 1");
							me.take_turnCB();
						}
						else{
							if(window.CL)console.log("not ready: "+num_animations_complete);
						}
					});
				}
				me.players[window.PLAYER_IDX].score+=me.solver.score;
				//NOTE:take_turnCB called after tile anim done, above (would fall-through w/o wait if here)
			}
			else{
				//this player exchange all tiles
				me.exchange(window.PLAYER_IDX);
				window.AMSTUCK+=1;
				if(window.CL)console.log("calling take_turnCB 2");
				me.take_turnCB();
			}
		}
		else{
			if(window.CL)console.log("calling take_turnCB 3");
			me.take_turnCB();
		}
		//just don't call me.take_turnCB() from here else short-circuits wait-for-player-to-finish
	}

			
	me.take_turnCB=function(){
		
		if(window.CL)console.log("@take_turnCB");	
		
		me.add_anim("GoStageR");
		me.add_anim("Default");
		me.add_anim("Taunt");
		
		if(window.PLAYER_IDX==1)
			me.trays[0].draw_tiles(1);
		else
			me.trays[1].draw_tiles(2);
		
		///////////////////////////////
		////INCREMENT PLAYER INDEX
		///////////////////////////////
		me.increment_player_idx();
		if(window.CL)console.log("player idx incremented:"+window.PLAYER_IDX);
		///////////////////////////////
		////PRE-MOVE ANIMATION
		///////////////////////////////
		if(window.PLAYERS[window.PLAYER_IDX].robot==false && window.AMSTUCK==0){//if next=human -> GoStageLeft
			if(window.CL)console.log("@PRE-MOVE-ANIMATION ADDING GoStageL player_idx="+window.PLAYER_IDX);
			me.add_anim("GoStageL");
			me.add_anim("Default");
		}
	}
	
	
	me.sleep=function(milliseconds) {
		var start = new Date().getTime();
			for (var i = 0; i < 1e7; i++) {
				if ((new Date().getTime() - start) > milliseconds){
				break;
			}
		}
	}
	me.add_anim=function(category,cb){
		if(window.CL)console.log("@add_anim "+category);
		if(typeof(cb)=="undefined")cb=null;
		var actor_name=window.PLAYERS[window.PLAYER_IDX].actor.name;
		var IRAND=parseInt(Math.floor( Math.random()*MANEUVERS[actor_name][category]['keys'].length ));
		var maneuver_name=MANEUVERS[actor_name][category]['keys'][IRAND];
		xdest=null;
		if(category=="GoStageR")
			xdest=window.innerWidth/2+window.PLAYERS[window.PLAYER_IDX].actor.x0-window.PLAYERS[window.PLAYER_IDX].actor.img.width/2;
		else if(category=="GoStageL")
			xdest=window.innerWidth/2-window.PLAYERS[window.PLAYER_IDX].actor.x0-window.PLAYERS[window.PLAYER_IDX].actor.img.width/2;
		obj={
			"qid":me.qid,
			"player_idx":window.PLAYER_IDX,
			"actor_name":actor_name,
			"category":category,
			"maneuver_name":maneuver_name,
			"xdest":xdest,
			"callback":cb,
		}

		if(window.CL)console.log("APPENDING QID="+me.qid+" "+actor_name+" "+maneuver_name);
		me.qid+=1;//before animate b/c animate can take time and get 2x same qid
		
		me.queue.push(obj)
		me.animate();
		
	}
	me.animate=function(){
		
		var obj;
		
		if(window.MANEUVER_IN_PROGRESS==true){
			if(window.CL)console.log("animate returning b/c IN_PROGRESS");
			return;//willl call self
		}
		else if(me.queue.length>0){
			window.MANEUVER_IN_PROGRESS=true;
			obj=me.queue.shift();
			if(window.CL)console.log("animate shifted-off QID="+obj['qid']+" "+obj['maneuver_name']);
		}
		else{
			if(window.CL)console.log("animate returning b/c empty queue: "+me.queue.length);
			return;//empty queue
		}
		
		var player_idx=obj['player_idx'];
		var actor_name=obj['actor_name'];
		var category=obj['category'];
		var maneuver_name=obj['maneuver_name'];
		var xdest=obj['xdest'];
		var callback=obj['callback'];
		
		if(window.CL)console.log("maneuver begin");
		if(window.CL)console.log("ANIMATE: "+obj['qid']+" "+me.queue.length+" "+player_idx+" "+actor_name+" "+category+" "+maneuver_name+" "+xdest);
		
		////////////////////////////////////////////////////
		//////////////////YES DESTINATION///////////////////
		////////////////////////////////////////////////////
		if(category=="GoStageL" || category=="GoStageR"){
		if(window.CL)console.log("ENTERING YES DESTINATION SECTION");
		var x_current=window.PLAYERS[player_idx].actor.div.getBoundingClientRect().left;
		if(window.CL)console.log("x_current="+x_current);
		var dx=xdest-x_current;
		if(window.CL)console.log("dx="+dx);
		var l_quantum=MANEUVERS[actor_name][category][maneuver_name].length;
		if(window.CL)console.log("l_quantum="+l_quantum);
		var dx_quantum=0;
		for(var qidx=0;qidx<l_quantum;qidx++)
			dx_quantum+=parseInt(MANEUVERS[actor_name][category][maneuver_name][qidx][1]);
		if(window.CL)console.log("dx_quantum="+dx_quantum);
		var N=Math.abs(dx/dx_quantum)+1;
		var M=[];
		var dx_list=0;
		for(var nidx=0;nidx<N;nidx++){
		for(var lidx=0;lidx<l_quantum;lidx++){
			var m=MANEUVERS[actor_name][category][maneuver_name][lidx];
			var m_copy=[];
			m_copy.push(m[0]);
			m_copy.push(m[1]);
			m_copy.push(m[2]);
			m_copy.push(m[3]);
			m_copy.push(m[4]);
			
			if(dx>=0){
				m_copy[1]="+="+Math.abs(m[1])+"px";
				dx_list+=Math.abs(m[1]);
			}
			else{
				m_copy[1]="-="+Math.abs(m[1])+"px";
				dx_list-=Math.abs(m[1]);
			}
			if(Math.abs(dx)>Math.abs(dx_list))
				M.push(m_copy);
		
		}}
		if(window.CL)console.log("made custom maneuver list of length: "+M.length);
		if(M.length==0)window.MANEUVER_IN_PROGRESS=false;
		
		var num_complete=0;
		var num_total=M.length;
		
		
		
		for(var midx=0;midx<num_total;midx++){
			
			if(!window.MANEUVER_IN_PROGRESS){
				window.PLAYERS[player_idx].actor.reloc();
				me.queue=[];
				break;//only changed externally by resetCB(), else wanders off-stage!
			}
			var actor_rect=document.getElementById(actor_name+"_actor_div").getBoundingClientRect();
			
			var surf=window.PLAYERS[player_idx].actor.div;
			
			$("#"+surf.id).animate({opacity:1.0},100, function(){
				
				try{
					
					//Now using actor's pre-loaded images:
					document.getElementById(actor_name+"_actor_img").src=window.PLAYERS[player_idx].actor.imgs[ M[num_complete][0] ].src;//"/static/tms/Actors/"+actor_name+"/"+M[num_complete][0];
					//window.PLAYERS[player_idx].actor.img=window.PLAYERS[player_idx].actor.imgs[ M[num_complete][0] ];
					
					$("#"+actor_name+"_actor_div").css({
						left:M[num_complete][1],
						top:M[num_complete][2],
					});
					num_complete++;
					
					actor_rect=document.getElementById(actor_name+"_actor_div").getBoundingClientRect();
					
					if(category=="GoStageL"){
						if(actor_rect.left < xdest){window.MANEUVER_IN_PROGRESS=false;condition=false;}
					}
					else if(category=="GoStageR"){
						if( (actor_rect.left+actor_rect.width) > xdest){window.MANEUVER_IN_PROGRESS=false;condition=false;}
					}
					
					if(num_complete==num_total){//here=wait until anim is complete
						
						if(window.CL)console.log("maneuver end:"+num_complete+"/"+num_total+" queue.length="+me.queue.length+" x="+actor_rect.left+","+(actor_rect.left+actor_rect.width));
						window.MANEUVER_IN_PROGRESS=false;
						if(callback!=null){
							if(window.CL)console.log("YES SECTION: TIMEOUT SET FOR CALLBACK 1.0s");
							window.setTimeout(callback,1000);
						}
						me.animate();
						
					}
					else{
						//console.log(M[num_complete][1]+","+M[num_complete][2]);
						//console.log(actor_rect.left+"/"+xdest);
						//window.PLAYERS[player_idx].actor.add_info(category+" "+me.queue.length+" "+actor_rect.left+"/"+xdest);
					}
				}
				catch(e){
					if(window.CL)console.log("->YES DESTINATION"+e);
					if(window.CL)console.log(actor_name+" "+category+" "+maneuver_name+" "+num_complete+" M.length="+M.length);
					window.MANEUVER_IN_PROGRESS=false;
					condition=false;
				}
			});
		}//for
		
		}//if
		////////////////////////////////////////////////////
		//////////////////NO DESTINATION////////////////////
		////////////////////////////////////////////////////
		else{
		
		if(window.CL)console.log("ENTERING NO DESTINATION SECTION");
		
		var num_complete=0;
		var num_total=MANEUVERS[actor_name][category][maneuver_name].length;
		window.MANEUVER_IN_PROGRESS=true;
		for(var midx=0;midx<num_total;midx++){
			if(!window.MANEUVER_IN_PROGRESS)break;
			var surf=window.PLAYERS[player_idx].actor.div;
			var img=window.PLAYERS[player_idx].actor.img;
			var imgname=MANEUVERS[actor_name][category][maneuver_name][midx][0];
			var dx=MANEUVERS[actor_name][category][maneuver_name][midx][1];
			var dy=MANEUVERS[actor_name][category][maneuver_name][midx][2];
			
			//window.PLAYERS[player_idx].actor.add_info(category+" "+me.queue.length);
			
			$("#"+surf.id).animate({opacity:1.0},100, function(){
				//console.log(midx+", "+actor_name+", "+imgname+", "+dx+", "+dy);
				try{
					
					//Now using actor's pre-loaded images:
					if(window.CL)console.log("in NO section referring to MANEUVERS");
					var fname=MANEUVERS[actor_name][category][maneuver_name][num_complete][0];
					document.getElementById(actor_name+"_actor_img").src=window.PLAYERS[player_idx].actor.imgs[ fname ].src;//"/static/tms/Actors/"+actor_name+"/"+M[num_complete][0];
					//document.getElementById(actor_name+"_actor_img").src="/static/tms/Actors/"+actor_name+"/"+MANEUVERS[actor_name][category][maneuver_name][num_complete][0];
					
					$("#"+actor_name+"_actor_div").css({
						left:MANEUVERS[actor_name][category][maneuver_name][num_complete][1],
						top:MANEUVERS[actor_name][category][maneuver_name][num_complete][2],
					});
					num_complete++;
					if(num_complete==num_total){
						if(window.CL)console.log("maneuver end");
						window.MANEUVER_IN_PROGRESS=false;
						if(callback!=null){
							if(window.CL)console.log("NO SECTION: TIMEOUT SET FOR CALLBACK 1.0s");
							window.setTimeout(callback,1000);
						}
						me.animate();
						
					}
					else{
						//console.log(document.getElementById(actor_name+"_actor_div").getBoundingClientRect().left+"/"+xdest);
					}
				}
				catch(e){
					if(window.CL)console.log("->NO DESTINATION "+e);
					if(window.CL)console.log(actor_name+" "+category+" "+maneuver_name+" "+num_complete);
					window.MANEUVER_IN_PROGRESS=false;
					
				}
			});
		}
		}
		
		
		if(!window.MANEUVER_IN_PROGRESS){
			if(window.CL)console.log("calling me.animate from within @end");
			me.animate();
		}
		
	}
	
	me.mouse_down=function(ev){
		var tile=null;
		var last_spot=null;
		try{
			//verify that target was tile and not ptval div:
			tile=ev.target;
			last_spot=ev.target.parentNode;
			pyld=JSON.parse(tile.id);
			log(pyld['uchar']);
		}
		catch(err){
			log(err);
			tile=ev.target.parentNode;
			last_spot=ev.target.parentNode.parentNode;
		}
		
		log("tile.id="+tile.id);
		log("last_spot.id="+last_spot.id);
		
		
		var found=false;
		for(var idx=0;idx<me.submission.length;idx++)
			if(me.submission[idx]['surf_id']==tile.id)
				found=true;
		
		log("mouse_down sec1 found="+found);
		
		if(!found){
			pyld={};
			try{
				window.LAST_SPOT_ID=last_spot.id;
				log("sec1 window.LAST_SPOT_ID="+window.LAST_SPOT_ID);
				
				pyld=JSON.parse(tile.id);
				log("mouse_down parse=okay");
				
				pyld['last_spot_id']=last_spot.id;
				
				pyld['surf_id']=tile.id;
				pyld['spot_id']='blank';
				pyld['uchar']=tile.innerHTML;
				pyld['class']=tile.className;
				me.submission.push(pyld);
				log("mouse_down submission added. "+me.submission.length);
			}
			catch(err){
				log("ERROR mouse_down sec2 "+err);
				id="player_"+(window.PLAYER_IDX+1)+"_indicator";
				document.getElementById(id).style.background="red";
			}
		}
	}
	
	me.drag=function(e){
		if(window.CL)console.log("drag");
		e.dataTransfer.setData("Text",e.target.id);
	}
	
	me.allow_drop=function(ev){
		if(window.CL)console.log("allow_drop");
		//if(e.target.occupied)return;
		//log(e.target.id);
		ev.preventDefault();
	}
	
	me.drop=function(ev){
		if(window.CL)console.log("drop");
		ev.preventDefault();
		var data=ev.dataTransfer.getData("Text");
		ev.target.appendChild(document.getElementById(data));
		
		msg="appending "+JSON.parse(data)['ukey']+" to spot "+JSON.parse(ev.target.id)['ridx']+", "+JSON.parse(ev.target.id)['cidx'];
		if(window.CL)console.log(msg);
		
		found=false;
		for(var idx=0;idx<me.submission.length;idx++){
			if(me.submission[idx]['surf_id']==data){
				me.submission[idx]['spot_id']=ev.target.id;
				found=true;
				break;
			}
		}
		
		//if submission not found (typically mouse error at mouse_down) then can still add it here:
		if(!found){
			try{
				pyld=JSON.parse(data);
				pyld['last_spot_id']=window.LAST_SPOT_ID;//check hos this gets set/where
				log("drop: 2nd setting lsid="+window.LAST_SPOT_ID+" "+me.submission.length);
				pyld['surf_id']=data;
				pyld['spot_id']=ev.target.id;
				pyld['uchar']=pyld['uchar'];
				pyld['class']=pyld['class'];
				
				if(ev.target.B==0)
					me.submission.push(pyld);
			}
			catch(err){
				log("drop post-add: "+err);
				//me.throwCB(e);
			}
		}
	}
	
	me.populate_scores_menu=function(){
		sb=document.getElementById("scores_menu")
		
		var modes=["Robot-Robot","Robot-Human","Human-Robot","Human-Human"];
		
		d=document.createElement("div");
		d.id='MODE_LABEL';
		d.innerHTML="<span>MODE:  "+window.MODE+": "+modes[window.MODE]+"</span>";
		sb.appendChild(d);

		d=document.createElement("div");
		d.id='LEVEL_LABEL';
		d.innerHTML="<span>Level:  "+window.LEVEL+"</span>";
		sb.appendChild(d);
		
		d=document.createElement("div");
		d.id='THRESHOLD_LABEL';
		d.innerHTML="<span>Goal:  "+window.THRESHOLD+"</span>";
		sb.appendChild(d);
	
		d=document.createElement("div");
		d.id='TUXFACTOR_LABEL';
		d.innerHTML="<span>TuxFactor:  "+window.TUXFACTOR+"</span>";
		sb.appendChild(d);
	
		d=document.createElement("div");
		d.innerHTML="<span>Player 1:  "+window.me.players[0].score+"</span>";
		sb.appendChild(d);
		
		d=document.createElement("div");
		d.innerHTML="<span>Player 2:  "+window.me.players[1].score+"</span>";
		sb.appendChild(d);
	}
	
	
	me.make_player_buttons=function(){
		//This gets called 1x at beginning, subsequent mgmt handled by TMS.set_indicator()
		tooltips=[
			['Move','Throw back','Draw new tiles and skip turn',],
			['Move','Throw back','Draw new tiles and skip turn',]
		];
		icons=[
			['arrow-r','delete','recycle'],
			['arrow-r','delete','recycle'],
		]
		ids=[
			['_b10','_b11','_b12'],
			['_b20','_b21','_b22',]
		];
		
		
		var player1_CBs=[window.THE_TMS_INSTANCE.commitCB,window.THE_TMS_INSTANCE.throwCB,window.THE_TMS_INSTANCE.exchange];
		var player1_viz=['visible','visible','visible',];
		
		var player2_CBs=[window.THE_TMS_INSTANCE.commitCB,window.THE_TMS_INSTANCE.throwCB,window.THE_TMS_INSTANCE.exchange];
		var player2_viz=['visible','visible','visible',];
		
		CBs=[
			player1_CBs,
			player2_CBs
		];
		
		viz=[
			player1_viz,
			player2_viz,
		];
		
		for(var pidx=1;pidx<3;pidx++){
			
			br=document.getElementById("br"+pidx);
			//while(br.hasChildNodes())
			//	delete br.lastChild;
			
			c=br.insertCell(-1);
			d=document.createElement("div");
			tt=document.createElement("table");
			rr=tt.insertRow(-1);
			
			for(var idx=0;idx<icons[pidx-1].length;idx++){
				
				cc=rr.insertCell(-1);
				
				pageB=document.createElement("input");
				pageB.type="button";
				cc.id=ids[pidx-1][idx];
				pageB.title=tooltips[pidx-1][idx];
				//pageB.value=decode("");
				pageB.className="ui-btn ui-btn-inline ui-mini ui-corner-all";
				pageB.setAttribute("data-icon",icons[pidx-1][idx]);
				pageB.setAttribute("data-mini","true");
				pageB.setAttribute("data-iconpos","notext");
				
				pageB.addEventListener("click",CBs[pidx-1][idx],false);
				
				cc.appendChild(pageB);
				
			}
			d.appendChild(tt);
			c.appendChild(d);
		}
	}
	return me;
}
