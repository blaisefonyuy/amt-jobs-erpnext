frappe.pages['amt-fleet-profitability'].on_page_load = function(wrapper) {
    const page = frappe.ui.make_app_page({parent: wrapper, title: '📈 Fleet Profitability Analysis', single_column: true});
    page.add_field({fieldtype:'Select', label:'Period', fieldname:'period', options:['This Month','Last Month','This Quarter','Last Quarter','Last 3 Months','Last 6 Months','This Year','Last Year','Dates of my choice'], default:'This Year', change() { if(!window.__amt_pf_busy) load(); }});
    page.add_field({fieldtype:'Date', label:__('From'), fieldname:'from_date', change() { amt_pf_dates(); }});
    page.add_field({fieldtype:'Date', label:__('To'), fieldname:'to_date', change() { amt_pf_dates(); }});
    function amt_pf_dates() {
        if (window.__amt_pf_busy || !page.fields_dict.from_date.get_value() || !page.fields_dict.to_date.get_value()) return;
        if (page.fields_dict.period.get_value() !== 'Dates of my choice') {
            window.__amt_pf_busy = 1; page.fields_dict.period.set_value('Dates of my choice');
            setTimeout(function() { window.__amt_pf_busy = 0; load(); }, 80);
        } else load();
    }
    page.add_field({fieldtype:'Select', label:'Category', fieldname:'category', options:['All','Crane','Forklift','Truck','Generator','Pickup','Other'], default:'All', change() { load(); }});
    page.add_action_item('🔄 Refresh', () => load());
    page.add_action_item('📊 Garage Dashboard', () => frappe.set_route('amt-garage-dashboard'));
    // amt_pf_todo (27 Nov 2026): previous / next period, sortable table, 'to do' flags
    function amt_pf_shift(dir){var f=page.fields_dict.from_date.get_value(),t=page.fields_dict.to_date.get_value();if(!f||!t)return;var me=moment(t).endOf('month').format('YYYY-MM-DD'),nf,nt;if(f.substr(8)==='01'&&(t===me||t===frappe.datetime.get_today())){var n=(parseInt(t.substr(0,4))*12+parseInt(t.substr(5,2)))-(parseInt(f.substr(0,4))*12+parseInt(f.substr(5,2)))+1;nf=moment(f).add(dir*n,'months').format('YYYY-MM-DD');nt=moment(nf).add(n-1,'months').endOf('month').format('YYYY-MM-DD');}else{var d=moment(t).diff(moment(f),'days')+1;nf=moment(f).add(dir*d,'days').format('YYYY-MM-DD');nt=moment(t).add(dir*d,'days').format('YYYY-MM-DD');}window.__amt_pf_busy=1;page.fields_dict.period.set_value('Dates of my choice');page.fields_dict.from_date.set_value(nf);page.fields_dict.to_date.set_value(nt);setTimeout(function(){window.__amt_pf_busy=0;load();},150);}
    // amt_pf_bar (30 Nov 2026): Period / From / To / Category always visible at the top of the page
    var SIGNF=null,HASSC=false,LAST=null;
    window.__amt_pf_sort=window.__amt_pf_sort||{k:'margin',dir:-1};
    window.amt_pf_open=function(k,eq){var r=window.__amt_pf_range||[];var o={date:['between',[r[0],r[1]]],usage_type:'Client Billing'};if(eq)o.equipment=eq;if(k==='norate'){frappe.set_route('Form','Fleet Equipment',eq);return;}if(k==='nofuel'){var NF=(window.__amt_pf_nofuel||[]).filter(function(x){return !eq||x.name===eq;});var h='<p>'+__('These machines have Bons (they worked) between {0} and {1} but no fuel log:',[frappe.datetime.str_to_user(r[0]),frappe.datetime.str_to_user(r[1])])+'</p>'+'<table class=\"table table-bordered\" style=\"font-size:12px\"><tr><th>'+__('Machine')+'</th><th>'+__('Hours on Bons')+'</th><th>'+__('Revenue')+'</th><th></th></tr>';NF.forEach(function(x){h+='<tr><td><a href=\"/app/fleet-equipment/'+encodeURIComponent(x.name)+'\">'+frappe.utils.escape_html(x.label)+'</a> <span style=\"color:#888\">'+x.name+'</span></td><td>'+Math.round(x.hours)+'</td><td>'+Math.round(x.rev).toLocaleString('fr-FR')+' XAF</td>'+'<td><a href=\"#\" class=\"amt-nf\" data-eq=\"'+x.name+'\">'+__('Add a fuel log')+'</a></td></tr>';});h+='</table><p style=\"color:#888;font-size:11px\">'+__('If the owner or the client supplied the fuel, no log is needed.')+'</p>';var dlg=frappe.msgprint({title:__('Working machines with no fuel log'),message:h,wide:true});setTimeout(function(){$('.amt-nf').off('click').on('click',function(ev){ev.preventDefault();var q=$(this).attr('data-eq');try{dlg.hide();}catch(x){}frappe.new_doc('Fuel Consumption Log',{equipment:q});});},200);return;}var NM=(window.__amt_pf_names||{})[k]||{},names=[];Object.keys(NM).forEach(function(q){if(!eq||q===eq)names=names.concat(NM[q]);});if(!names.length){frappe.msgprint(__('Nothing to show'));return;}frappe.route_options={name:['in',names]};frappe.set_route('List','Equipment Usage Log');};
    var $ = window.$;
    $(wrapper).find('.page-content').html('<div id="fleet-profit" style="padding:16px;font-family:Arial,sans-serif;"><div id="pf-bar" style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin-bottom:14px;"></div><div id="fleet-loading" style="text-align:center;padding:60px;color:#888;"><div style="font-size:36px;">⏳</div><div>Loading profitability data...</div></div><div id="fleet-content" style="display:none;"></div></div>');
    (function(){var lab=function(t){return '<div style="font-size:12px;color:#666;margin-bottom:2px;">'+__(t)+'</div>';};var opt=function(a){return a.map(function(x){return '<option value="'+x+'">'+__(x)+'</option>';}).join('');};$('#pf-bar').html('<div>'+lab('Period')+'<select id="pf-period" class="form-control input-sm" style="min-width:160px">'+opt(['This Month','Last Month','This Quarter','Last Quarter','Last 3 Months','Last 6 Months','This Year','Last Year','Dates of my choice'])+'</select></div>'+'<div>'+lab('From')+'<input type="date" id="pf-from" class="form-control input-sm"></div>'+'<div>'+lab('To')+'<input type="date" id="pf-to" class="form-control input-sm"></div>'+'<div>'+lab('Category')+'<select id="pf-cat" class="form-control input-sm" style="min-width:130px">'+opt(['All','Crane','Forklift','Truck','Trailer','Generator','Pickup','Other'])+'</select></div>');try{$(page.page_form).hide();}catch(x){}$('#pf-period').val(page.fields_dict.period.get_value()||'This Year').on('change',function(){var v=this.value;window.__amt_pf_busy=1;page.fields_dict.period.set_value(v);setTimeout(function(){window.__amt_pf_busy=0;load();},150);});$('#pf-from,#pf-to').on('change',function(){var f=$('#pf-from').val(),t=$('#pf-to').val();if(!f||!t)return;if(f>t){frappe.msgprint(__('From must be before To'));return;}window.__amt_pf_busy=1;page.fields_dict.period.set_value('Dates of my choice');page.fields_dict.from_date.set_value(f);page.fields_dict.to_date.set_value(t);setTimeout(function(){window.__amt_pf_busy=0;$('#pf-period').val('Dates of my choice');load();},200);});$('#pf-cat').val(page.fields_dict.category.get_value()||'All').on('change',function(){var v=this.value;window.__amt_pf_busy=1;page.fields_dict.category.set_value(v);setTimeout(function(){window.__amt_pf_busy=0;load();},150);});})();
    var BLUE='#1F3864', GOLD='#C9A227', GREEN='#1E6B3C', RED='#C00000';
    function get_date_range(period) {
        var today=frappe.datetime.get_today(), y=parseInt(today.substr(0,4)), m=parseInt(today.substr(5,2));
        if(period==='Dates of my choice'){var fa=page.fields_dict.from_date.get_value(),fb=page.fields_dict.to_date.get_value();if(fa&&fb)return [fa,fb];}
        if(period==='Last Year') return [(y-1)+'-01-01',(y-1)+'-12-31'];
        if(period==='This Month') return [today.substr(0,7)+'-01',today];
        if(period==='Last Month'){var lm=m===1?12:m-1,ly=m===1?y-1:y,lms=String(lm).padStart(2,'0'),days=new Date(ly,lm,0).getDate();return [ly+'-'+lms+'-01',ly+'-'+lms+'-'+days];}
        if(period==='Last 3 Months') return [frappe.datetime.add_months(today,-3).substr(0,7)+'-01',today];
        if(period==='Last 6 Months') return [frappe.datetime.add_months(today,-6).substr(0,7)+'-01',today];if(period==='This Quarter'){var qs=Math.floor((m-1)/3)*3+1;return [y+'-'+String(qs).padStart(2,'0')+'-01',today];}if(period==='Last Quarter'){var q2=Math.floor((m-1)/3)*3+1-3,qy=y;if(q2<1){q2+=12;qy=y-1;}var qe=q2+2,qd=new Date(qy,qe,0).getDate();return [qy+'-'+String(q2).padStart(2,'0')+'-01',qy+'-'+String(qe).padStart(2,'0')+'-'+qd];}
        return [y+'-01-01',y+'-12-31'];
    }
    function fmt(n){if(!n)return '0';if(n>=1e6)return (n/1e6).toFixed(2)+' M';if(n>=1e3)return (n/1e3).toFixed(0)+' K';return Math.round(n).toLocaleString();}
    function mc(pct){if(pct<0)return RED;if(pct<10)return GOLD;if(pct<25)return '#2E75B6';return GREEN;}
    function load() {
        $('#fleet-loading').show(); $('#fleet-content').hide();
        var period=page.fields_dict.period.get_value()||'This Year';
        var category=page.fields_dict.category.get_value()||'All';
        var dr=get_date_range(period), date_from=dr[0], date_to=dr[1];$('#pf-from').val(date_from);$('#pf-to').val(date_to);$('#pf-period').val(period);$('#pf-cat').val(category);
        if(period!=='Dates of my choice'){window.__amt_pf_busy=1;page.fields_dict.from_date.set_value(date_from);page.fields_dict.to_date.set_value(date_to);setTimeout(function(){window.__amt_pf_busy=0;},300);}
        else period=frappe.datetime.str_to_user(date_from)+' → '+frappe.datetime.str_to_user(date_to);
        var af={category:['!=','']};
        if(category!=='All') af.category=category;
        var _a=[],_u=[],_m=[],_f=[],_e=[],_done=0;
        function done_one(){_done++;if(_done<5)return;render(_a,_u,_m,_f,_e,period,date_from,date_to);}
        frappe.call({method:'frappe.client.get_list',args:{doctype:'Fleet Equipment',fields:['name','equipment_name','category','immatriculation','tracked_by','current_km','current_hours','last_service_date','next_service_due','billing_item','default_client_rate','status','ownership','hire_supplier','hire_rate','hire_unit'],filters:af,limit:500,limit_page_length:500},callback:function(r){_a=r.message||[];done_one();}});
        frappe.model.with_doctype('Equipment Usage Log',function(){var mf=function(f){return frappe.meta.has_field('Equipment Usage Log',f);};SIGNF=['bon_signed','signed','signed_bon','is_signed'].filter(mf)[0]||null;HASSC=mf('service_completed');var fl=['name','equipment','date','amount','quantity','unit','usage_type','duration_hours','unit_price','billed','job'].filter(function(f){return f==='name'||mf(f);});if(SIGNF)fl.push(SIGNF);if(HASSC)fl.push('service_completed');frappe.call({method:'frappe.client.get_list',args:{doctype:'Equipment Usage Log',fields:fl,filters:{date:['between',[date_from,date_to]],docstatus:['<',2]},limit:5000,limit_page_length:5000},callback:function(r){_u=r.message||[];done_one();}});});
        frappe.call({method:'frappe.client.get_list',args:{doctype:'Maintenance Log',fields:['equipment','date','total_cost','service_type'],filters:{docstatus:1,date:['between',[date_from,date_to]]},limit:1000,limit_page_length:1000},callback:function(r){_m=r.message||[];done_one();}});
        frappe.call({method:'frappe.client.get_list',args:{doctype:'Fuel Consumption Log',fields:['equipment','date','fuel_cost','consumption_liters','fuel_type'],filters:{docstatus:1,date:['between',[date_from,date_to]]},limit:2000,limit_page_length:2000},callback:function(r){_f=r.message||[];done_one();}});
        frappe.call({method:'amt_eer_costs',args:{date_from:date_from,date_to:date_to},callback:function(r){_e=r.message||{};done_one();},error:function(){_e={};done_one();}});
    }
    function render(assets,usage,maint,fuel,expenses,period,date_from,date_to) {
        LAST=Array.prototype.slice.call(arguments);window.__amt_pf_range=[date_from,date_to];
        var ed={};
        assets.forEach(function(a){ed[a.name]={name:a.name,label:a.equipment_name||a.name,category:a.category||'Other',plate:a.immatriculation||'',next_service:a.next_service_due||'',revenue:0,maint_cost:0,fuel_cost:0,other_cost:0,hire_cost:0,todo:{noprice:0,unbilled:0,unbilled_amt:0,unsigned:0,notdone:0,nojob:0},hired:a.ownership==='Hired',norate:(a.ownership==='Hired'&&!(parseFloat(a.hire_rate)>0)),hire:(a.ownership==='Hired'&&parseFloat(a.hire_rate)>0)?{rate:parseFloat(a.hire_rate),unit:a.hire_unit||'Hour',days:{},months:{}}:null,total_cost:0,margin:0,margin_pct:0,monthly:{},hours:0,internal_rev:0,earner:!!(a.billing_item||parseFloat(a.default_client_rate)>0)};});
        var NMS={};function NM(k,e,u){e.todo[k]++;NMS[k]=NMS[k]||{};(NMS[k][u.equipment]=NMS[k][u.equipment]||[]).push(u.name);}
        usage.forEach(function(u){var e=ed[u.equipment];if(!e)return;var amt=parseFloat(u.amount)||0;if(!u.usage_type||u.usage_type==='Client Billing'){var t=e.todo;if(!u.billed){if(!(parseFloat(u.unit_price)>0)||!amt)NM('noprice',e,u);else{NM('unbilled',e,u);t.unbilled_amt+=amt;}if(SIGNF&&!u[SIGNF])NM('unsigned',e,u);if(HASSC&&!u.service_completed)NM('notdone',e,u);}if(!u.job)NM('nojob',e,u);}e.hours+=Math.max(0,parseFloat(u.duration_hours)||0);if(e.hire){var hm=(u.date||'').substr(0,7),h=e.hire,hc=0;if(h.unit==='Hour')hc=Math.max(0,parseFloat(u.quantity)||parseFloat(u.duration_hours)||0)*h.rate;else if(h.unit==='% of revenue')hc=amt*h.rate/100;else if(h.unit==='Day'){if(!h.days[u.date]){h.days[u.date]=1;hc=h.rate;}}else if(h.unit==='Month'){if(!h.months[hm]){h.months[hm]=1;hc=h.rate;}}e.hire_cost+=hc;if(!e.monthly[hm])e.monthly[hm]={rev:0,cost:0};e.monthly[hm].cost+=hc;}if(u.usage_type&&u.usage_type!=='Client Billing'){e.internal_rev+=amt;return;}e.revenue+=amt;var mon=(u.date||'').substr(0,7);if(!e.monthly[mon])e.monthly[mon]={rev:0,cost:0};e.monthly[mon].rev+=amt;});
        maint.forEach(function(m){if(!ed[m.equipment])return;ed[m.equipment].maint_cost+=parseFloat(m.total_cost)||0;var mon=(m.date||'').substr(0,7);if(!ed[m.equipment].monthly[mon])ed[m.equipment].monthly[mon]={rev:0,cost:0};ed[m.equipment].monthly[mon].cost+=parseFloat(m.total_cost)||0;});
        fuel.forEach(function(f){if(!ed[f.equipment])return;ed[f.equipment].fuel_cost+=parseFloat(f.fuel_cost)||0;var mon=(f.date||'').substr(0,7);if(!ed[f.equipment].monthly[mon])ed[f.equipment].monthly[mon]={rev:0,cost:0};ed[f.equipment].monthly[mon].cost+=parseFloat(f.fuel_cost)||0;});
        var be=(expenses&&expenses.by_equipment)||{};Object.keys(be).forEach(function(k){if(!ed[k])return;ed[k].other_cost+=parseFloat(be[k])||0;});var garage_overhead=parseFloat((expenses||{}).overhead)||0,store_buys=parseFloat((expenses||{}).store)||0,iou_pending=parseFloat((expenses||{}).pending_justification)||0;
        window.__amt_pf_names=NMS;
        var data=Object.values(ed);
        data.forEach(function(e){e.total_cost=e.maint_cost+e.fuel_cost+e.other_cost+e.hire_cost;e.margin=e.revenue-e.total_cost;if(e.revenue>0)e.earner=true;e.margin_pct=e.revenue>0?(e.margin/e.revenue*100):(e.total_cost>0?-100:0);});
        window.__amt_pf_nofuel=[];data.forEach(function(e){var t=e.todo,L=[];if(t.noprice)L.push(['noprice',t.noprice+' '+__('Bons without price'),'#C00000']);if(e.norate)L.push(['norate',__('hire rate missing'),'#C00000']);if(t.notdone)L.push(['notdone',t.notdone+' '+__('service not confirmed'),'#C9A227']);if(t.unsigned)L.push(['unsigned',t.unsigned+' '+__('not signed'),'#888']);if(t.nojob)L.push(['nojob',t.nojob+' '+__('without Job Request'),'#C9A227']);if(t.unbilled)L.push(['unbilled',t.unbilled+' '+__('to invoice')+' ('+fmt(t.unbilled_amt)+')','#2E75B6']);if(e.earner&&e.hours>0&&!e.fuel_cost&&!e.hired){L.push(['nofuel',__('no fuel log'),'#C9A227']);window.__amt_pf_nofuel.push({name:e.name,label:e.label,hours:e.hours,rev:e.revenue});}if(e.hired||t.noprice||t.unbilled)e.earner=true;e.todo_list=L;e.todo_n=L.filter(function(x){return x[0]!=='unbilled'&&x[0]!=='unsigned';}).length;});
        var active=data.filter(function(e){return e.revenue>0||e.total_cost>0||e.hours>0||e.todo.noprice>0;});
        var sorted=active.slice().sort(function(a,b){return b.margin-a.margin;});
        var earners=sorted.filter(function(e){return e.earner;});var support=active.filter(function(e){return !e.earner;});
        var top5=earners.filter(function(e){return e.margin>0;}).slice(0,5);
        var bottom5=earners.slice().sort(function(a,b){return a.margin-b.margin;}).filter(function(e){return e.margin<=0||e.margin_pct<10;}).slice(0,5);
        var support_cost=support.reduce(function(a,e){return a+e.total_cost;},0);
        var earn_rev=earners.reduce(function(a,e){return a+e.revenue;},0);var earn_cost=earners.reduce(function(a,e){return a+e.total_cost;},0);
        var idle_n=data.length-active.length;var hours=data.reduce(function(a,e){return a+e.hours;},0);var internal_rev=data.reduce(function(a,e){return a+e.internal_rev;},0);
        var total_rev=active.reduce(function(a,e){return a+e.revenue;},0);
        var total_cost=active.reduce(function(a,e){return a+e.total_cost;},0);
        var total_margin=total_rev-total_cost;
        var total_pct=total_rev>0?(total_margin/total_rev*100).toFixed(1):0;
        var monthly_agg={};
        active.forEach(function(e){Object.keys(e.monthly).forEach(function(mon){if(!monthly_agg[mon])monthly_agg[mon]={rev:0,cost:0};monthly_agg[mon].rev+=e.monthly[mon].rev;monthly_agg[mon].cost+=e.monthly[mon].cost;});});
        var months=Object.keys(monthly_agg).sort();
        var html='';
        var TT={noprice:0,notdone:0,unsigned:0,nojob:0,unbilled:0,unbilled_amt:0,norate:0,nofuel:0};active.forEach(function(e){['noprice','notdone','unsigned','nojob','unbilled'].forEach(function(k){TT[k]+=e.todo[k];});TT.unbilled_amt+=e.todo.unbilled_amt;if(e.norate)TT.norate++;e.todo_list.forEach(function(x){if(x[0]==='nofuel')TT.nofuel++;});});
        var TB=[['noprice',TT.noprice,__('Bons without price — client not billed'),'#C00000'],['norate',TT.norate,__('Hired machines without hire rate'),'#C00000'],['notdone',TT.notdone,__('Bons — service not confirmed (blocks billing)'),'#C9A227'],['nojob',TT.nojob,__('Bons without Job Request'),'#C9A227'],['nofuel',TT.nofuel,__('Working machines with no fuel log'),'#C9A227'],['unsigned',TT.unsigned,__('Bons not signed by the client'),'#888'],['unbilled',TT.unbilled,__('Bons not yet marked invoiced in ERPNext')+' — '+fmt(TT.unbilled_amt)+' XAF','#2E75B6']].filter(function(x){return x[1]>0;});
        if(TB.length){html+='<div style="background:#fff8e1;border:1px solid #f0d58c;border-radius:8px;padding:10px 14px;margin-bottom:14px;"><div style="font-weight:700;font-size:13px;margin-bottom:6px;">⚠️ '+__('Not yet done in the system for this period')+'</div><div style="display:flex;flex-wrap:wrap;gap:8px;">';TB.forEach(function(x){html+='<span data-todo="'+x[0]+'" style="cursor:pointer;background:#fff;border:1px solid '+x[3]+';color:'+x[3]+';border-radius:12px;padding:3px 10px;font-size:12px;" title="'+__('Click to see the list')+'"><b>'+x[1]+'</b> '+x[2]+'</span>';});html+='</div><div style="font-size:10px;color:#888;margin-top:6px;">'+__('Margins below are only right once these are done.')+'</div></div>';}
        html+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px;">';
        html+='<div style="background:'+BLUE+';border-radius:8px;padding:16px;text-align:center;"><div style="color:#fff;font-size:11px;opacity:0.8;">Revenue from client Bons</div><div style="color:#fff;font-size:22px;font-weight:700;">'+fmt(total_rev)+' XAF</div></div>';
        html+='<div style="background:'+RED+';border-radius:8px;padding:16px;text-align:center;"><div style="color:#fff;font-size:11px;opacity:0.8;">Costs: fuel + repairs + parts + hire</div><div style="color:#fff;font-size:22px;font-weight:700;">'+fmt(total_cost)+' XAF</div></div>';
        html+='<div style="background:'+(total_margin>=0?GREEN:RED)+';border-radius:8px;padding:16px;text-align:center;"><div style="color:#fff;font-size:11px;opacity:0.8;">Margin (revenue − costs)</div><div style="color:#fff;font-size:22px;font-weight:700;">'+fmt(total_margin)+' XAF</div></div>';
        html+='<div style="background:'+(parseFloat(total_pct)>=20?GREEN:parseFloat(total_pct)>=0?GOLD:RED)+';border-radius:8px;padding:16px;text-align:center;"><div style="color:#fff;font-size:11px;opacity:0.8;">Margin %</div><div style="color:#fff;font-size:22px;font-weight:700;">'+total_pct+'%</div></div>';
        html+='</div>';
        html+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px;">';
        function mini(v,l,c,sub){return '<div style="background:#fff;border:1px solid #e0e4ee;border-left:4px solid '+c+';border-radius:8px;padding:10px 14px;"><div style="font-size:18px;font-weight:700;color:'+c+';">'+v+'</div><div style="font-size:11px;color:#666;">'+l+'</div>'+(sub?'<div style="font-size:10px;color:#999;">'+sub+'</div>':'')+'</div>';}
        html+=mini(fmt(earn_rev-earn_cost)+' XAF','Earning fleet margin',(earn_rev-earn_cost)>=0?GREEN:RED,earners.length+' revenue machines · '+(earn_rev>0?((earn_rev-earn_cost)/earn_rev*100).toFixed(1):'0')+'%');
        html+=mini(fmt(support_cost)+' XAF','Support fleet cost',GOLD,support.length+' pickups / cars / generators (overhead, no revenue expected)');
        html+=mini(idle_n+' / '+data.length,'Machines with nothing recorded','#888','no revenue and no cost recorded');
        html+=mini(Math.round(hours).toLocaleString()+' h','Hours logged',BLUE,'from Equipment Usage Logs');
        if(internal_rev>0)html+=mini(fmt(internal_rev)+' XAF','Internal recharges',BLUE,'inter-department / internal use (not in revenue)');
        html+=mini(fmt(garage_overhead)+' XAF','Garage overhead',GOLD,'request lines with no machine (tools, workshop consumables)');
        html+=mini(fmt(store_buys)+' XAF','Parts bought for the store',BLUE,'charged to machines when fitted (Maintenance Log)');
        if(iou_pending>0)html+=mini(fmt(iou_pending)+' XAF','Cash advances not justified',RED,'not yet charged to any machine');
        html+='</div>';
        if(months.length>0){
            var max_val=0;months.forEach(function(mon){max_val=Math.max(max_val,monthly_agg[mon].rev,monthly_agg[mon].cost);});
            html+='<div style="background:#fff;border:1px solid #e0e4ee;border-radius:8px;margin-bottom:16px;overflow:hidden;">';
            html+='<div style="background:'+BLUE+';padding:12px 16px;"><span style="color:#fff;font-weight:700;font-size:14px;">📈 Monthly Revenue vs Cost — '+period+'</span></div>';
            html+='<div style="padding:16px;"><div style="display:flex;gap:4px;align-items:flex-end;height:120px;padding-bottom:20px;">';
            months.forEach(function(mon){var rv=monthly_agg[mon].rev,ct=monthly_agg[mon].cost,rv_pct=max_val>0?rv/max_val*100:0,ct_pct=max_val>0?ct/max_val*100:0;html+='<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;"><div style="display:flex;gap:2px;align-items:flex-end;height:100px;"><div style="width:14px;height:'+rv_pct+'%;background:'+BLUE+';border-radius:2px 2px 0 0;" title="'+fmt(rv)+' XAF"></div><div style="width:14px;height:'+ct_pct+'%;background:'+RED+';border-radius:2px 2px 0 0;" title="'+fmt(ct)+' XAF"></div></div><div style="font-size:9px;color:#888;">'+mon.substr(5)+'</div></div>';});
            html+='</div><div style="display:flex;gap:16px;justify-content:center;margin-top:4px;"><span style="font-size:10px;color:#888;"><span style="display:inline-block;width:10px;height:10px;background:'+BLUE+';border-radius:2px;"></span> Revenue</span><span style="font-size:10px;color:#888;"><span style="display:inline-block;width:10px;height:10px;background:'+RED+';border-radius:2px;"></span> Cost</span></div></div></div>';
        }
        html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;">';
        html+='<div style="background:#fff;border:1px solid #e0e4ee;border-radius:8px;overflow:hidden;"><div style="background:'+GREEN+';padding:10px 14px;"><span style="color:#fff;font-weight:700;font-size:13px;">🏆 Top Earning Equipment</span></div><table style="width:100%;border-collapse:collapse;"><thead><tr style="background:#f5f6fa;"><th style="padding:6px 10px;text-align:left;font-size:10px;">Equipment</th><th style="padding:6px 10px;text-align:right;font-size:10px;">Revenue</th><th style="padding:6px 10px;text-align:right;font-size:10px;">Margin%</th></tr></thead><tbody>';
        if(!top5.length)html+='<tr><td colspan="3" style="padding:12px;text-align:center;color:#888;font-size:11px;">No profitable machine in this period</td></tr>';
        top5.forEach(function(e){html+='<tr style="border-bottom:1px solid #f0f0f0;cursor:pointer;" onclick="frappe.set_route(\'Form\',\'Fleet Equipment\',\''+e.name+'\')"><td style="padding:6px 10px;font-size:11px;font-weight:600;">'+e.label.substr(0,30)+'</td><td style="padding:6px 10px;font-size:11px;text-align:right;">'+fmt(e.revenue)+'</td><td style="padding:6px 10px;text-align:right;"><span style="color:'+mc(e.margin_pct)+';font-weight:700;font-size:11px;">'+e.margin_pct.toFixed(1)+'%</span></td></tr>';});
        html+='</tbody></table></div>';
        html+='<div style="background:#fff;border:1px solid #e0e4ee;border-radius:8px;overflow:hidden;"><div style="background:'+RED+';padding:10px 14px;"><span style="color:#fff;font-weight:700;font-size:13px;">⚠️ Earning Fleet — Low or Negative Margin</span></div><table style="width:100%;border-collapse:collapse;"><thead><tr style="background:#f5f6fa;"><th style="padding:6px 10px;text-align:left;font-size:10px;">Equipment</th><th style="padding:6px 10px;text-align:right;font-size:10px;">Margin</th><th style="padding:6px 10px;text-align:right;font-size:10px;">Margin%</th></tr></thead><tbody>';
        if(!bottom5.length)html+='<tr><td colspan="3" style="padding:12px;text-align:center;color:#888;font-size:11px;">All earning machines above 10% margin</td></tr>';
        bottom5.forEach(function(e){html+='<tr style="border-bottom:1px solid #f0f0f0;cursor:pointer;" onclick="frappe.set_route(\'Form\',\'Fleet Equipment\',\''+e.name+'\')"><td style="padding:6px 10px;font-size:11px;font-weight:600;">'+e.label.substr(0,30)+'</td><td style="padding:6px 10px;font-size:11px;text-align:right;">'+fmt(e.margin)+'</td><td style="padding:6px 10px;text-align:right;"><span style="color:'+mc(e.margin_pct)+';font-weight:700;font-size:11px;">'+e.margin_pct.toFixed(1)+'%</span></td></tr>';});
        html+='</tbody></table></div></div>';
        var today=frappe.datetime.get_today();
        html+='<div style="background:#fff;border:1px solid #e0e4ee;border-radius:8px;overflow:hidden;">';
        html+='<div style="background:'+BLUE+';padding:12px 16px;display:flex;justify-content:space-between;"><span style="color:#fff;font-weight:700;font-size:14px;">📋 Equipment Profitability Detail</span><span style="color:rgba(255,255,255,0.7);font-size:11px;">'+active.length+' active | '+date_from+' to '+date_to+'</span></div>';
        html+='<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:11px;"><thead><tr style="background:#f5f6fa;">';
        var SK=['label','category','earner','plate','hours','revenue','fuel_cost','maint_cost','other_cost','hire_cost','total_cost','margin','margin_pct','todo_n','next_service'],SS=window.__amt_pf_sort;['Equipment','Category','Type','Plate','Hours','Revenue','Fuel Cost','Maint Cost','Requests','Hire cost','Total Cost','Margin','Margin%','To do','Next Service'].forEach(function(h,i){html+='<th data-sort="'+SK[i]+'" style="cursor:pointer;padding:8px 10px;text-align:'+(i>=4&&i<=12?'right':'left')+';" title="'+__('Click to sort')+'">'+h+(SS.k===SK[i]?(SS.dir>0?' ▲':' ▼'):'')+'</th>';});
        html+='</tr></thead><tbody>';
        var tsorted=active.slice().sort(function(a,b){var k=SS.k,x=a[k],y=b[k];if(typeof x==='string'||typeof y==='string'){x=String(x||'');y=String(y||'');return SS.dir*x.localeCompare(y);}return SS.dir*((+x||0)-(+y||0));});
        if(tsorted.length===0){html+='<tr><td colspan="15" style="padding:20px;text-align:center;color:#888;">No activity recorded for this period.</td></tr>';}
        tsorted.forEach(function(e){var svc_color='#888';if(e.next_service&&e.next_service<today)svc_color=RED;else if(e.next_service&&e.next_service<frappe.datetime.add_days(today,7))svc_color=GOLD;html+='<tr style="border-bottom:1px solid #f0f0f0;cursor:pointer;" onclick="frappe.set_route(\'Form\',\'Fleet Equipment\',\''+e.name+'\')"><td style="padding:7px 10px;font-weight:600;color:'+BLUE+';">'+e.label.substr(0,35)+'</td><td style="padding:7px 10px;color:#666;">'+e.category+'</td><td style="padding:7px 10px;"><span style="font-size:10px;color:'+(e.earner?GREEN:'#888')+';font-weight:600;">'+(e.earner?'Earning':'Support')+'</span></td><td style="padding:7px 10px;color:#888;">'+e.plate+'</td><td style="padding:7px 10px;text-align:right;color:#666;">'+(e.hours?Math.round(e.hours):'—')+'</td><td style="padding:7px 10px;text-align:right;color:'+GREEN+';font-weight:600;">'+fmt(e.revenue)+'</td><td style="padding:7px 10px;text-align:right;color:#666;">'+fmt(e.fuel_cost)+'</td><td style="padding:7px 10px;text-align:right;color:#666;">'+fmt(e.maint_cost)+'</td><td style="padding:7px 10px;text-align:right;color:#666;">'+fmt(e.other_cost)+'</td><td style="padding:7px 10px;text-align:right;color:#666;" title="'+(e.hire?(e.hire.rate.toLocaleString('fr-FR')+' XAF / '+__(e.hire.unit)):'')+'">'+(e.hire_cost?fmt(e.hire_cost):'—')+'</td><td style="padding:7px 10px;text-align:right;color:'+RED+';">'+fmt(e.total_cost)+'</td><td style="padding:7px 10px;text-align:right;font-weight:700;color:'+(e.margin>=0?GREEN:RED)+';">'+fmt(e.margin)+'</td><td style="padding:7px 10px;text-align:center;">'+(e.earner?'<span style="background:'+mc(e.margin_pct)+';color:#fff;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;">'+e.margin_pct.toFixed(1)+'%</span>':'<span style="color:#888;font-size:10px;">overhead</span>')+'</td><td style="padding:7px 10px;font-size:10px;">'+(e.todo_list.length?e.todo_list.map(function(x){return '<span onclick="event.stopPropagation();window.amt_pf_open(\''+x[0]+'\',\''+e.name+'\')" style="display:inline-block;margin:1px 2px;color:'+x[2]+';border:1px solid '+x[2]+';border-radius:9px;padding:0 6px;white-space:nowrap;">'+x[1]+'</span>';}).join(''):'<span style="color:#1E6B3C;">✓</span>')+'</td><td style="padding:7px 10px;font-size:10px;color:'+svc_color+';">'+(e.next_service||'—')+'</td></tr>';});
        html+='</tbody></table></div></div>';
        $('#fleet-content').html(html);
        $('#fleet-content').find('[data-todo]').on('click',function(){window.amt_pf_open($(this).attr('data-todo'),null);});
        $('#fleet-content').find('th[data-sort]').on('click',function(){var k=$(this).attr('data-sort'),S=window.__amt_pf_sort;if(S.k===k)S.dir=-S.dir;else{S.k=k;S.dir=(k==='label'||k==='category'||k==='plate'||k==='next_service')?1:-1;}if(LAST)render.apply(null,LAST);});
        $('#fleet-loading').hide();
        $('#fleet-content').show();
    }
    load();
};

// ---- AMT i18n (30 Oct 2026, deploy_bilingual.py): shows this page in the user's language ----
// Texts are looked up in the Translation list (frappe._messages). Do not edit below this line.
(function () {
    if (!window.amt_i18n) {
        var SKIP = {SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 0, CODE: 1, PRE: 1};
        var DATA = /\d|^[A-Z]{1,3}$|^(XAF|L|h|km|M|K|%|x|·|—|–|-|→|\||\/)$|^[^A-Za-zÀ-ÿ]+$/;
        var tr = function (s) {
            var m = frappe._messages || {};
            var t = (s || '').trim();
            if (!t || !/[A-Za-zÀ-ÿ]{2}/.test(t)) return s;
            if (m[t]) return s.replace(t, m[t]);
            // numbers / names around a known text: "12 Bons, paperwork complete", "Diesel low: 120 L"
            var w = t.split(/\s+/);
            for (var i = 0; i <= Math.min(3, w.length - 1); i++) {
                if (i > 0 && !DATA.test(w[i - 1])) break;
                for (var j = w.length; j > i; j--) {
                    var key = w.slice(i, j).join(' ');
                    var tail = w.slice(j);
                    var ok_tail = !tail.length || /[:\-–—(]$/.test(key) || tail.every(function (x) { return DATA.test(x); });
                    var bare = key.replace(/\s*:$/, ''), sep = key.slice(bare.length);
                    if (ok_tail && /[A-Za-zÀ-ÿ]{2}/.test(key) && (m[key] && (i > 0 || j < w.length) || (sep && m[bare]))) {
                        var out = w.slice(0, i).concat([m[key] || (m[bare] + sep)]).concat(tail).join(' ');
                        return s.replace(t, out);
                    }
                }
            }
            return s;
        };
        var walk = function (node) {
            if (!node) return;
            if (node.nodeType === 3) {
                var v = node.nodeValue, n = tr(v);
                if (n !== v) node.nodeValue = n;
                return;
            }
            if (node.nodeType !== 1 || SKIP[node.nodeName] === 1 || node.isContentEditable) return;
            ['placeholder', 'title', 'data-original-title'].forEach(function (att) {
                var v = node.getAttribute && node.getAttribute(att);
                if (v) { var n = tr(v); if (n !== v) node.setAttribute(att, n); }
            });
            for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
        };
        var html = function (h) {
            if (!h || typeof h !== 'string') return h;
            return h.replace(/>([^<>]+)</g, function (all, txt) { return '>' + tr(txt) + '<'; })
                    .replace(/<title>([^<]*)<\/title>/, function (all, txt) { return '<title>' + tr(txt) + '</title>'; });
        };
        var watch = function (root) {
            if (!root || root.__amt_i18n) return;
            root.__amt_i18n = 1;
            walk(root);
            var busy = false;
            new MutationObserver(function (list) {
                if (busy) return;
                busy = true;
                list.forEach(function (r) {
                    if (r.type === 'characterData') walk(r.target);
                    (r.addedNodes || []).forEach(function (n) { walk(n); });
                });
                busy = false;
            }).observe(root, {childList: true, subtree: true, characterData: true});
            // print windows opened by the page
            if (!window.__amt_open) {
                window.__amt_open = window.open;
                window.open = function () {
                    var w = window.__amt_open.apply(window, arguments);
                    try {
                        if (w && w.document && !w.document.__amt) {
                            var dw = w.document.write.bind(w.document);
                            w.document.write = function (h) { return dw(html(h)); };
                            w.document.__amt = 1;
                        }
                    } catch (e) { /* other origin */ }
                    return w;
                };
            }
        };
        window.amt_i18n = {tr: tr, html: html, walk: walk, watch: watch};
    }
    var PAGE = 'amt-fleet-profitability';
    var pg = frappe.pages[PAGE];
    if (pg && pg.on_page_load && !pg.__amt_i18n) {
        var load = pg.on_page_load;
        pg.on_page_load = function (wrapper) {
            var r = load.apply(this, arguments);
            window.amt_i18n.watch(wrapper);
            return r;
        };
        pg.__amt_i18n = 1;
    }
})();
