(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))r(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function n(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(s){if(s.ep)return;s.ep=!0;const o=n(s);fetch(s.href,o)}})();const U=[{id:"big-yang",name:"大阳线",bias:"up",biasText:"多方占优",summary:"开盘后一路被买盘推高，收盘明显高于开盘，实体很长。",meaning:"说明这一段时间买方力量明显强于卖方。出现在下跌末端或突破位置时，常被看作多方重新掌控节奏；出现在连续大涨之后，则要警惕追高。",context:"先看它出现在上涨、下跌还是横盘里，再看实体是否伴随放量。单根大阳线不能单独当成买卖依据。",candles:[{o:42,h:78,l:38,c:74}]},{id:"big-yin",name:"大阴线",bias:"down",biasText:"空方占优",summary:"开盘后卖压持续，收盘明显低于开盘，实体很长。",meaning:"说明卖方在这一段占上风。高位出现的大阴线，常表示上涨动能减弱；低位大阴线则可能是恐慌抛售，后面是否止跌要看随后几根K线。",context:"大阴线的下影线如果很长，说明盘中曾有承接，读法会和大阴线本身不同。",candles:[{o:76,h:80,l:34,c:38}]},{id:"small-yang",name:"小阳线",bias:"flat",biasText:"多方略强",summary:"收盘高于开盘，但实体较短，上下影线可长可短。",meaning:"买方略占优势，但力度有限。连续小阳线缓慢抬升，常见于温和上涨；单独一根小阳线，方向意义不强。",context:"把它放回前后几根K线里看，比单独命名更有用。",candles:[{o:48,h:62,l:40,c:58}]},{id:"small-yin",name:"小阴线",bias:"flat",biasText:"空方略强",summary:"收盘低于开盘，实体较短。",meaning:"卖方略占优势。上涨途中的小阴线可能只是休整；下跌途中连续小阴线，则说明跌势仍在延续。",context:"小阴线本身不代表反转，关键看它打断的是哪一段趋势。",candles:[{o:58,h:66,l:42,c:48}]},{id:"doji",name:"十字星",bias:"flat",biasText:"多空僵持",summary:"开盘价和收盘价几乎相同，实体极短，上下都可能留有影线。",meaning:"这一段买卖双方力量接近。出现在一段明显趋势之后，表示原来的方向开始犹豫；出现在横盘中，意义较弱。",context:"十字星是提醒，不是结论。下一根K线收在哪一侧，往往比十字星本身更重要。",candles:[{o:52,h:70,l:34,c:53}]},{id:"long-doji",name:"长腿十字星",bias:"flat",biasText:"波动剧烈后回到原点",summary:"实体几乎没有，但上影线和下影线都很长。",meaning:"盘中多空都大幅出手，最后又回到开盘附近。说明分歧很大，原有趋势的稳定性下降。",context:"高位长腿十字星偏谨慎，低位长腿十字星要等随后确认，不宜提前下结论。",candles:[{o:51,h:88,l:14,c:50}]},{id:"gravestone",name:"墓碑线",bias:"down",biasText:"冲高回落",summary:"开盘和收盘都在全天低位附近，上方留下很长的上影线。",meaning:"价格一度被推高，但收盘前被卖盘压回。出现在上涨之后，常被看作上方抛压变重。",context:"若随后一根K线继续走弱，墓碑线的警示才更完整。",candles:[{o:28,h:82,l:24,c:27}]},{id:"dragonfly",name:"蜻蜓线",bias:"up",biasText:"探底回升",summary:"开盘和收盘都在全天高位附近，下方留下很长的下影线。",meaning:"价格一度被打低，但收盘前被买盘拉回。出现在下跌之后，常被看作下方开始有承接。",context:"蜻蜓线和锤子线相近，都要结合出现的位置，以及下一根是否继续走强。",candles:[{o:74,h:78,l:22,c:75}]},{id:"hammer",name:"锤子线",bias:"up",biasText:"下跌后的止跌观察",summary:"实体较小，位于K线上方，下影线至少约为实体的两倍，上影线很短或没有。",meaning:"盘中一度下跌，但收盘被拉回。它出现在一段下跌之后，才称为锤子线，表示下方可能有买盘接住。",context:"同样的形状如果出现在上涨之后，名称和含义都不同，要改看上吊线。",candles:[{o:72,h:74,l:60,c:62},{o:60,h:62,l:46,c:48},{o:50,h:54,l:22,c:52}]},{id:"hanging",name:"上吊线",bias:"down",biasText:"上涨后的转弱观察",summary:"外形和锤子线相同：小实体在上，长下影线在下。区别在于它出现在上涨之后。",meaning:"上涨过程中盘中出现过明显回落，虽然收盘被拉回，但说明下方已经有人卖出。它是提醒，不是立刻反转的证明。",context:"若下一根收出阴线，且跌破上吊线实体，转弱的意味才更清楚。",candles:[{o:36,h:48,l:34,c:46},{o:48,h:62,l:46,c:60},{o:62,h:66,l:38,c:64}]},{id:"inverted-hammer",name:"倒锤子线",bias:"up",biasText:"下跌后的试探上攻",summary:"实体较小，位于K线下方，上影线很长，下影线很短。出现在下跌之后。",meaning:"买方曾经把价格推高，但没能守住。它说明上方开始有人尝试买入，仍需下一根K线确认。",context:"不要和上涨之后的射击之星混为一谈，位置决定名称。",candles:[{o:70,h:72,l:56,c:58},{o:56,h:58,l:42,c:44},{o:42,h:70,l:40,c:46}]},{id:"shooting-star",name:"射击之星",bias:"down",biasText:"上涨后的冲高回落",summary:"小实体在下，长上影线在上。出现在一段上涨之后。",meaning:"价格冲高后回落，收盘回到低位附近，说明高位抛压加重。",context:"若随后不能再创新高，射击之星的转弱含义会更明确。",candles:[{o:34,h:46,l:32,c:44},{o:46,h:60,l:44,c:58},{o:60,h:86,l:56,c:58}]},{id:"marubozu-yang",name:"光头光脚阳线",bias:"up",biasText:"买方几乎全程主导",summary:"收盘高于开盘，几乎没有上下影线，开盘接近最低，收盘接近最高。",meaning:"从开盘到收盘，价格很少被打回去，说明这一段买方控制力很强。",context:"力度强不等于可以忽略位置。连续大涨后的光头光脚阳线，也可能是情绪高点。",candles:[{o:36,h:78,l:36,c:78}]},{id:"spinning",name:"纺锤线",bias:"flat",biasText:"方向不清",summary:"实体较短，上下影线都比较明显，但没有十字星那么极端。",meaning:"多空都有动作，谁也没有明显占优。趋势中出现纺锤线，表示推进速度放慢。",context:"纺锤线适合当作节奏变化的提示，不适合单独判断涨跌。",candles:[{o:50,h:72,l:30,c:56}]}],Q=[{id:"bull-engulf",name:"看涨吞没",bias:"up",biasText:"下跌后的多方反攻",summary:"先出现一根阴线，随后一根阳线的实体把前一根阴线实体完全包住。",meaning:"第二天买方不仅收复失地，还超过前一天的开盘价，说明下跌后多方力量突然增强。",context:"出现在一段下跌之后更有意义。阳线实体越大、吞没越完整，形态越清楚。",candles:[{o:68,h:70,l:52,c:54},{o:50,h:76,l:48,c:74}]},{id:"bear-engulf",name:"看跌吞没",bias:"down",biasText:"上涨后的空方反攻",summary:"先出现一根阳线，随后一根阴线的实体把前一根阳线实体完全包住。",meaning:"卖方把前一天的涨幅全部吃掉，并收到更低位置，说明上涨后空方转强。",context:"出现在一段上涨之后更值得重视。若阴线吞没时放量，形态更完整。",candles:[{o:40,h:58,l:38,c:56},{o:60,h:62,l:32,c:34}]},{id:"piercing",name:"刺透形态",bias:"up",biasText:"低开后收回一半以上",summary:"下跌中先出阴线，次日低开，但收盘重新回到前一根阴线实体的中点上方。",meaning:"开盘虽然更弱，收盘却收复了前一日跌幅的一半以上，说明低位有承接。",context:"刺透没有看涨吞没那么强，因为它通常没有完全超过前一根阴线的开盘价。",candles:[{o:70,h:72,l:46,c:48},{o:42,h:64,l:40,c:62}]},{id:"dark-cloud",name:"乌云盖顶",bias:"down",biasText:"高开后跌回一半以下",summary:"上涨中先出阳线，次日高开，但收盘跌回前一根阳线实体的中点下方。",meaning:"开盘看起来更强，收盘却把前一日涨幅吐回一半以上，说明高位抛压出现。",context:"它弱于看跌吞没。若收盘没有跌破前一根阳线中点，就不能按乌云盖顶来读。",candles:[{o:38,h:64,l:36,c:62},{o:68,h:72,l:46,c:48}]},{id:"morning-star",name:"早晨之星",bias:"up",biasText:"三根K线的底部转折观察",summary:"下跌中先出大阴线，中间一根实体很小，第三根大阳线收回到第一根阴线实体内部较高位置。",meaning:"先是下跌延续，中间多空僵持，随后买方重新夺回主动。三根合在一起，才构成早晨之星。",context:"中间那根可以是小实体或十字星。第三根阳线收得越高，形态越清楚。",candles:[{o:74,h:76,l:50,c:52},{o:48,h:54,l:42,c:47},{o:50,h:72,l:48,c:70}]},{id:"evening-star",name:"黄昏之星",bias:"down",biasText:"三根K线的顶部转折观察",summary:"上涨中先出大阳线，中间一根实体很小，第三根大阴线跌回第一根阳线实体内部较低位置。",meaning:"先是上涨延续，中间出现犹豫，随后卖方重新掌控。",context:"黄昏之星和早晨之星互为镜像，都要放在一段明确趋势之后看。",candles:[{o:34,h:60,l:32,c:58},{o:62,h:68,l:56,c:63},{o:60,h:62,l:36,c:38}]},{id:"three-soldiers",name:"红三兵",bias:"up",biasText:"连续推进的阳线",summary:"连续三根阳线，收盘价逐步抬高，实体比较完整，上影线通常不长。",meaning:"买方连续三天把收盘价推高，说明上涨节奏比较整齐。",context:"若三根阳线越来越短，或上影线越来越长，推进力度可能在减弱。低位起步的红三兵比高位连涨更值得观察。",candles:[{o:36,h:50,l:34,c:48},{o:46,h:62,l:44,c:60},{o:58,h:74,l:56,c:72}]},{id:"three-crows",name:"三只乌鸦",bias:"down",biasText:"连续推进的阴线",summary:"连续三根阴线，收盘价逐步降低，实体比较完整。",meaning:"卖方连续三天把收盘价压低，说明下跌节奏比较整齐。",context:"高位出现的三只乌鸦，比已经大跌之后的三只乌鸦更需要谨慎看待。",candles:[{o:74,h:76,l:60,c:62},{o:64,h:66,l:48,c:50},{o:52,h:54,l:34,c:36}]},{id:"bull-harami",name:"看涨孕线",bias:"up",biasText:"大阴线后的收敛",summary:"先出现一根大阴线，随后一根较小的K线，实体完全落在前一根阴线实体之内。",meaning:"下跌的力度突然收住，说明卖方不再像前一天那样顺畅。它是减速信号，确认要看后面能否转强。",context:"孕线的第二根可以是小阳线或小阴线。关键是实体被包在前一根大阴线里面。",candles:[{o:74,h:76,l:40,c:42},{o:48,h:58,l:46,c:56}]},{id:"bear-harami",name:"看跌孕线",bias:"down",biasText:"大阳线后的收敛",summary:"先出现一根大阳线，随后一根较小的K线，实体落在前一根阳线实体之内。",meaning:"上涨突然放缓，说明买方推进不再顺畅。",context:"看跌孕线同样只是提醒。若随后收出阴线并跌回，转弱含义才更完整。",candles:[{o:36,h:72,l:34,c:70},{o:62,h:66,l:52,c:54}]},{id:"tweezer-top",name:"平头顶部",bias:"down",biasText:"同一高点两次受阻",summary:"相邻两根K线的最高价几乎相同，第二根往往收弱。",meaning:"价格两次上攻到相近位置都没能站稳，说明这一带有抛压。",context:"平头看的是高点对齐，不要求两根K线颜色相同。最好出现在一段上涨之后。",candles:[{o:42,h:70,l:40,c:66},{o:64,h:70,l:48,c:50}]},{id:"fake-break-up",name:"假向上突破",bias:"down",biasText:"冲过前高后站不住",summary:"价格刚越过前几根K线的高点，下一根又收回前高之下。",meaning:"突破没有被收盘守住。追进去的买盘如果离场，会变成额外卖压。",context:"练习时看到刚过前高，先问有没有站稳，而不是看见突破就买入。",candles:[{o:40,h:52,l:38,c:50},{o:50,h:64,l:48,c:62},{o:63,h:72,l:54,c:56}]},{id:"fake-break-down",name:"假向下突破",bias:"up",biasText:"跌破前低后拉回",summary:"价格刚跌破前几根K线的低点，下一根又收回前低之上。",meaning:"破位没有被收盘确认。急着杀跌的人可能把低点卖给了承接盘。",context:"跌破不等于趋势已经反转。要看收回后，价格能不能继续离开前低。",candles:[{o:66,h:68,l:54,c:56},{o:55,h:57,l:42,c:44},{o:43,h:60,l:41,c:58}]},{id:"micro-up",name:"向上微通道",bias:"up",biasText:"连续收阳且低点抬高",summary:"连续多根阳线，收盘逐步抬高，回调很浅。",meaning:"买方连续控制收盘，趋势很整齐。它强，也容易诱使人在最陡的一段追进去。",context:"看到微通道，先找上一段的起涨低点作为失效参考，不要在连续大阳的最后一根才追买。",candles:[{o:30,h:42,l:28,c:40},{o:39,h:52,l:38,c:50},{o:49,h:62,l:48,c:60},{o:59,h:74,l:58,c:72}]},{id:"tweezer-bottom",name:"平头底部",bias:"up",biasText:"同一低点两次止跌",summary:"相邻两根K线的最低价几乎相同，第二根往往收回。",meaning:"价格两次下探到相近位置都被拉回，说明这一带有承接。",context:"平头底部要出现在一段下跌之后，单独的低点重合意义有限。",candles:[{o:64,h:66,l:32,c:36},{o:38,h:58,l:32,c:56}]}],X=[...U,...Q],bt=[["锤子线","上吊线","蜻蜓线","倒锤子线"],["射击之星","墓碑线","倒锤子线","上吊线"],["看涨吞没","刺透形态","看涨孕线","平头底部"],["看跌吞没","乌云盖顶","看跌孕线","平头顶部"],["早晨之星","黄昏之星","看涨吞没","看跌吞没"],["红三兵","向上微通道","三只乌鸦","大阳线"],["大阳线","光头光脚阳线","大阴线","小阳线"],["十字星","长腿十字星","纺锤线","小阴线"],["假向上突破","平头顶部","射击之星","乌云盖顶"],["假向下突破","平头底部","蜻蜓线","刺透形态"],["小阳线","小阴线","纺锤线","十字星"]],Wt=[{id:"blind",title:"双盲在练什么",points:["第一层隐藏标的名称和日期，避免靠“我记得这只票”作答。","第二层隐藏还没走出的K线，避免事后看图觉得买卖点很明显。","作答时只根据已经出现的实体、影线、趋势位置做决定。","揭晓后再对照随后走势，看的是决策过程，不是猜对一次涨跌。","真实日K双盲改用近十年A股行情。先按固定顺序读图，再写动作、仓位、失效位置和理由。","案例库里还有港股、美股、日股、韩股、台股、德股、法股和全球指数的真实形态片段，可先藏名称和后市再对照。","提交后先一根一根揭晓后市。名称和日期留到后市看完再公开，避免提前被结果带走。"]},{id:"frame",title:"每张图的固定观察顺序",points:["先看趋势：上涨、下跌，还是震荡。","再看位置：靠近前低支撑、前高压力，还是停在中间。","再看量能：最后一根和最近几根，相对前面是放大、缩小，还是差不多。示意K线没有成交量，就选看不清。","然后看这几根K线：实体谁更长，影线被哪一方收回。","最后写动作、仓位、失效位置和理由。理由至少写清为什么动手，以及错了怎么办。"]},{id:"loop",title:"一场训练怎么走",points:["读图只根据已经出现的K线，不猜名称，也不猜后面会不会涨。","决策要留下记录：做什么、做多重、哪里算看错、依据是什么。","揭晓后先看失效位置有没有被打到，再看自己当时的理由是否站得住。","后市涨跌不直接算对错。过程完整、没有逆着结构动手，这一题才算通过。","同一类错误反复出现时，下一轮就只练这一项，例如底部反转或止损纪律。"]},{id:"mistakes",title:"五个常见误区",points:["只背名称，不看它出现在趋势的什么位置。锤子线在下跌末端和上涨中继不是一回事。","把一根K线当成确定答案。它只说明这一段多空谁更强，不保证下一根方向。","不看量价。没有放量的突破，可信度要下降。当前示意K线不带成交量，练习时仍要主动问这一句。","只复盘看起来很标准的成功图。错题才是下一轮该练的题目。","知道形态却没有规则。规则至少包括入场条件、失效位置、仓位和什么情况放弃。"]},{id:"plan",title:"30天训练安排",points:["第1周只认结构：每天问三句，现在是趋势还是震荡，靠近支撑还是压力，这一根是多方强还是空方强。","第2周把感觉写成条件：不逆着明显趋势，位置说得清，失效位置写得下，才允许动作不是观望。","第3周专门练纪律：买入前写明最多亏在哪里；连续两笔违反规则就停一轮。","第4周只看重复错误，把出现最多的一条改成下一次的限制，例如连续大阳后不追买。"]},{id:"t1",title:"按A股T+1来练",points:["当天买入不能当天卖出，所以看对形态也不等于可以立刻下单。","早盘波动大，练习时默认把开盘前半小时当成观察，不当成必须动作的时间。","更适合先练信息更完整的决策：结构清楚、失效位置明确，否则选择观望。","止损写在结构上，例如跌破这根K线的低点，而不是随便写一个百分比。"]},{id:"intraday",title:"分时K线怎么练日本蜡烛图",points:["同一套单根和组合形态，可以放到1分钟、3分钟、5分钟和1小时K线上认。","先看这组K线出现前是上涨、下跌还是震荡，再比较实体长短和影线被哪一方收回。","1分钟和3分钟更新快，噪音更多；5分钟适合练短线节奏；1小时线更接近一段完整的多空较量。","A股1小时K线按交易时段划分，常见时点是10:30、11:30、14:00、15:00。3分钟K线由连续1分钟合成。","练习时周期可以看见，名称、时间和后市先藏起来。揭晓后对照随后几根，复盘的是当时有没有认对形态和位置。"]},{id:"long",title:"长期走势怎么练",points:["长期练习改看周K，先判断这段已经走完的走势是上升、下降还是震荡。","名称、代码和日期都先藏起来，避免靠“这是某只热门票”直接下结论。","上升看高点与低点是否逐步抬高，下降看是否逐步降低，来回穿越同一区间更接近震荡。","揭晓后再看随后若干周，复盘的是当时对结构的判断，不是事后解释涨跌。"]}],Vt="#e24d4d",Ut="#2f9d6a";function I(t,e,n={}){t._chartCandles=e,t._chartOptions=n,V(t,e,n,null),Jt(t)}function V(t,e,n,r){var ft;const s=window.devicePixelRatio||1,o=t.clientWidth||640,i=t.clientHeight||280;t.width=Math.floor(o*s),t.height=Math.floor(i*s);const l=t.getContext("2d");if(l.setTransform(s,0,0,s,0,0),l.clearRect(0,0,o,i),!e.length)return;const c=n.volume!==!1&&e.some(f=>f.v),d=!!(n.showDates&&((ft=e[0])!=null&&ft.date)),u={top:18,right:16,bottom:d?54:28,left:58},m=c?Math.round((i-u.top-u.bottom)*.22):0,$=o-u.left-u.right,y=i-u.top-u.bottom-m-(c?8:0),k=e.map(f=>f.h),T=e.map(f=>f.l),M=Math.max(...k),v=Math.min(...T),N=Math.max(M-v,Math.abs(M)*.002,.01),w=$/e.length,L=Math.max(1,Math.min(16,w*.56)),C=f=>u.top+(M-f)/N*y,O=f=>Math.abs(f)>=100?f.toFixed(1):f.toFixed(2);l.strokeStyle="rgba(154, 173, 162, 0.18)",l.fillStyle="#9aada2",l.font="11px Segoe UI, Microsoft YaHei, sans-serif",l.lineWidth=1;for(let f=0;f<4;f+=1){const S=M-N/3*f,g=u.top+y/3*f;l.beginPath(),l.moveTo(u.left,g),l.lineTo(o-u.right,g),l.stroke(),l.fillText(O(S),4,g+4)}if(Number.isInteger(n.revealFrom)&&n.revealFrom>0&&n.revealFrom<e.length){const f=u.left+w*n.revealFrom;l.save(),l.strokeStyle="rgba(215, 177, 90, 0.8)",l.setLineDash([4,4]),l.beginPath(),l.moveTo(f,u.top),l.lineTo(f,u.top+y+(c?m+8:0)),l.stroke(),l.restore(),l.fillStyle="#d7b15a",l.fillText("揭晓",Math.min(f+4,o-42),u.top+12)}if(e.forEach((f,S)=>{const g=u.left+w*S+w/2,D=f.c>=f.o?Vt:Ut,P=C(Math.max(f.o,f.c)),_t=C(Math.min(f.o,f.c)),zt=Math.max(_t-P,1.5);l.strokeStyle=D,l.fillStyle=D,l.beginPath(),l.moveTo(g,C(f.h)),l.lineTo(g,C(f.l)),l.stroke(),l.fillRect(g-L/2,P,L,zt)}),c){const f=Math.max(...e.map(g=>g.v||0),1),S=u.top+y+8;e.forEach((g,F)=>{const D=u.left+w*F+w/2,P=(g.v||0)/f*m;l.fillStyle=g.c>=g.o?"rgba(226, 77, 77, 0.7)":"rgba(47, 157, 106, 0.7)",l.fillRect(D-L/2,S+m-P,L,Math.max(P,1))})}if(d&&(l.fillStyle="#9aada2",l.font="11px Segoe UI, Microsoft YaHei, sans-serif",[0,Math.floor((e.length-1)/2),e.length-1].forEach(S=>{const g=Yt(e[S].date),F=u.left+w*S+w/2,D=Math.max(56,g.length*7);l.fillText(g,Math.min(Math.max(F-D/2,u.left),o-D-8),i-30)})),Number.isInteger(r)&&e[r]){const f=e[r],S=u.left+w*r+w/2;l.save(),l.strokeStyle="rgba(215, 177, 90, 0.7)",l.setLineDash([3,3]),l.beginPath(),l.moveTo(S,u.top),l.lineTo(S,u.top+y),l.stroke(),l.restore();const g=[f.date||"",`开 ${O(f.o)}`,`高 ${O(f.h)}`,`低 ${O(f.l)}`,`收 ${O(f.c)}`];f.v&&g.push(`量 ${Math.round(f.v)}`);const F=g.filter(Boolean).join("  ");l.fillStyle="rgba(16, 21, 18, 0.88)",l.fillRect(u.left,2,Math.min(o-u.left-8,F.length*7.2+12),16),l.fillStyle="#e7efe9",l.fillText(F,u.left+6,14)}n.caption&&(l.fillStyle="#9aada2",l.font="12px Segoe UI, Microsoft YaHei, sans-serif",l.fillText(n.caption,u.left,i-8)),t._chartLayout={pad:u,slot:w,count:e.length}}function Yt(t){const e=String(t||"");return e.length>=16?e.slice(5,16):e}function Jt(t){t._hoverBound||(t._hoverBound=!0,t.addEventListener("mousemove",e=>{const n=t._chartLayout,r=t._chartCandles||[];if(!n||!r.length)return;const s=t.getBoundingClientRect(),o=e.clientX-s.left,i=Math.floor((o-n.pad.left)/n.slot);if(i<0||i>=r.length){V(t,r,t._chartOptions||{},null);return}V(t,r,t._chartOptions||{},i)}),t.addEventListener("mouseleave",()=>{V(t,t._chartCandles||[],t._chartOptions||{},null)}))}function Gt(t){return t.candles.map(e=>({...e}))}function gt(t,e=16){const n=Math.max(...t.map(i=>i.h)),r=Math.min(...t.map(i=>i.l)),s=e/Math.max(n-r,1),o=t[0].o;return t.map(i=>({o:o+(i.o-o)*s,h:o+(i.h-o)*s,l:o+(i.l-o)*s,c:o+(i.c-o)*s}))}function Qt(t){const e=gt(Gt(t),18);if(t.candles.length>1)return e;const n=[];let r=t.bias==="down"?36:t.bias==="up"?68:50;const s=t.bias==="down"?6:t.bias==="up"?-6:0;for(let i=0;i<4;i+=1){const c=s===0?i%2===0?2:-2:i===2?-s*.45:s,d=r,u=d+c;n.push({o:d,c:u,h:Math.max(d,u)+2,l:Math.min(d,u)-2}),r=u}const o=n[n.length-1].c-e[0].o;return[...n,{o:e[0].o+o,h:e[0].h+o,l:e[0].l+o,c:e[0].c+o}]}const _="/kline-trainer/data";function q(t){return t.map(e=>({date:e[0],o:e[1],h:e[2],l:e[3],c:e[4],v:e[5]}))}function Xt(t){const e=[];let n=null;return t.forEach(r=>{const s=Zt(r.date);if(!n||n.key!==s){n={key:s,date:r.date,o:r.o,h:r.h,l:r.l,c:r.c,v:r.v},e.push(n);return}n.h=Math.max(n.h,r.h),n.l=Math.min(n.l,r.l),n.c=r.c,n.v+=r.v,n.date=r.date}),e}function Zt(t){const[e,n,r]=t.split("-").map(Number),s=new Date(e,n-1,r),o=s.getDay()||7;s.setDate(s.getDate()-o+1);const i=s.getFullYear(),l=String(s.getMonth()+1).padStart(2,"0"),c=String(s.getDate()).padStart(2,"0");return`${i}-${l}-${c}`}function yt(t,e={}){if(t.length<2)return"震荡";const n=e.minChange??.12,r=t[0].c,o=(t[t.length-1].c-r)/r,i=Math.floor(t.length/2),l=t.slice(0,i),c=t.slice(i),d=Math.max(...l.map(v=>v.h)),u=Math.max(...c.map(v=>v.h)),m=Math.min(...l.map(v=>v.l)),$=Math.min(...c.map(v=>v.l)),y=u>=d,k=$>=m*.98,T=$<=m,M=u<=d*1.02;if(o>n&&y&&k)return"上升";if(o<-n&&T&&M)return"下降";if(e.structure){if(o>n)return"上升";if(o<-n)return"下降";if(o>n*.5&&y&&$>m)return"上升";if(o<-n*.5&&T&&u<d)return"下降"}return"震荡"}function et(t){return t.length?t.reduce((e,n)=>e+n,0)/t.length:0}function Y(t){return t==null||!Number.isFinite(t)?"看不清":t>=1.25?"放大":t<=.8?"缩小":"平稳"}function lt(t){const e=t.map(u=>u.v||0);if(e.length<6||e.every(u=>!u))return{label:"看不清",lastRatio:null,recentRatio:null};const n=et(e.slice(-11,-1)),r=et(e.slice(-13,-3)),s=n?e[e.length-1]/n:null,o=r?et(e.slice(-3))/r:null,i=Y(s),l=Y(o),c=[i,l].filter(u=>u==="放大"||u==="缩小");let d="平稳";return c.includes("放大")&&!c.includes("缩小")?d="放大":c.includes("缩小")&&!c.includes("放大")?d="缩小":c.includes("放大")&&c.includes("缩小")?d=i:i==="看不清"&&l==="看不清"&&(d="看不清"),{label:d,lastRatio:s,recentRatio:o}}function te(t,e){const n=lt(e);return t==="看不清"?n.label==="看不清":[Y(n.lastRatio),Y(n.recentRatio)].includes(t)}function $t(t,e){const n=yt(t,e);return n==="上升"?"上涨":n==="下降"?"下跌":"震荡"}function B(t){return String(t||"").replace(/\s+/g,"").replace(/Ａ/g,"A").replace(/Ｂ/g,"B").toLowerCase()}async function ee(){const t=await fetch(`${_}/status.json`,{cache:"no-store"});return t.ok?t.json():null}async function ae(){const t=await fetch(`${_}/universe.json`,{cache:"no-store"});return t.ok?t.json():{stocks:[],count:0}}async function ct(t){const e=await fetch(`${_}/klines/${t}.json`,{cache:"no-store"});if(!e.ok)throw new Error("missing");return e.json()}async function ne(){const t=await fetch(`${_}/cases.json`,{cache:"no-store"});return t.ok?t.json():{cases:[],markets:[],patterns:[],count:0}}async function re(){const t=await fetch(`${_}/intraday-cases.json`,{cache:"no-store"});return t.ok?t.json():{cases:[],periods:[],patterns:[],count:0,periodLabels:{}}}const vt=[{id:"全部",label:"全部周期"},{id:"1m",label:"1分钟"},{id:"3m",label:"3分钟"},{id:"5m",label:"5分钟"},{id:"60m",label:"1小时"}],se={"1m":"1分钟K线更新最快，同一形态出现得更密。先看它落在开盘后、午盘还是尾盘，再比较实体和影线。","3m":"3分钟K线由连续1分钟合成，能滤掉一部分跳动，仍适合观察短线多空转换。","5m":"5分钟是常用短线周期。形态要放回当天已经走完的这一段里看，单根K线只说明这一小段谁更强。","60m":"A股1小时K线按交易时段划分，常见时点是10:30、11:30、14:00、15:00。它比分钟线更接近一段完整的多空较量。"};function J(t){var e;return((e=vt.find(n=>n.id===t))==null?void 0:e.label)||t}function dt(t){return se[t]||"同一套日本蜡烛图读法可以放到不同周期上练，先看位置，再看形态。"}function oe(t){return X.find(e=>e.name===t)||null}function ie(t){const n=(bt.find(s=>s.includes(t))||[]).filter(s=>s!==t),r=X.map(s=>s.name).filter(s=>s!==t&&!n.includes(s));return kt([...n,...r]).slice(0,3)}function kt(t){const e=[...t];for(let n=e.length-1;n>0;n-=1){const r=Math.floor(Math.random()*(n+1));[e[n],e[r]]=[e[r],e[n]]}return e}function le(){return{data:{cases:[],periods:[],patterns:[],count:0,periodLabels:{}},period:"全部",pattern:"全部",query:"",id:"",page:0,hideFuture:!0,loading:!1,error:"",focusSearch:!1,view:"home",drill:null}}function E(t){const e=B(t.query);return(t.data.cases||[]).filter(n=>t.period!=="全部"&&n.period!==t.period||t.pattern!=="全部"&&n.pattern!==t.pattern?!1:e?[n.code,n.name,n.pattern,n.periodLabel,n.date].some(r=>B(r).includes(e)):!0)}function wt(t){const e=E(t);return e.find(n=>n.id===t.id)||e[0]||null}function ce(t){const e=t.page*40;return E(t).slice(e,e+40)}function xt(t,e){const n=q(t.bars||[]);return e?n.slice(0,(t.patternIndex||0)+1):n}function de(t){const e=E({...t,pattern:"全部",query:""});if(!e.length)return null;const n=e[Math.floor(Math.random()*e.length)],r=xt(n,!0),s=q(n.bars||[]).slice((n.patternIndex||0)+1);return{item:n,visible:r,future:s,choices:kt([n.pattern,...ie(n.pattern)]),picked:"",revealed:!1,shownFuture:0}}function h(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Mt(t){return`
    <div class="actions period-bar">
      ${vt.map(e=>`
        <button class="btn ${t.period===e.id?"primary":""}" data-intraday-period="${e.id}">${e.label}</button>
      `).join("")}
    </div>
  `}function ue(t,e){if(t.drill)return pe(t,e);if(t.view==="browse")return fe(t);const n=t.data||{count:0};return`
    ${e}
    <section class="drill">
      <h2>分时形态练习</h2>
      <p>把日本蜡烛图的单根和组合形态，放到真实的1分钟、3分钟、5分钟和1小时K线上练。名称、时间和后市先藏起来，先判断这组K线最接近哪种形态。</p>
      <p class="note">同一形态在不同周期上读法相同：先看出现前是上涨、下跌还是震荡，再看实体和影线。短周期噪音更多，1小时线更接近一段完整较量。练习只用于训练，不构成投资建议。</p>
      ${Mt(t)}
      <div class="meta">
        <span class="pill">案例 ${n.count||0}</span>
        <span class="pill">当前周期 ${J(t.period)}</span>
        <span class="pill">覆盖 ${E({...t,pattern:"全部",query:""}).length} 题</span>
      </div>
      <div class="actions">
        <button class="btn primary" data-start-intraday="1">开始认形态</button>
        <button class="btn" data-intraday-view="browse">浏览分时案例</button>
      </div>
      ${t.loading?'<p class="note">正在读取分时案例…</p>':""}
      ${t.error?`<p class="form-error">${h(t.error)}</p>`:""}
    </section>
    <div class="guides">
      ${["1m","3m","5m","60m"].map(r=>`
        <article class="guide">
          <h2>${J(r)}</h2>
          <ul><li>${dt(r)}</li></ul>
        </article>
      `).join("")}
    </div>
  `}function pe(t,e){const n=t.drill,r=n.item,s=oe(r.pattern),o=n.revealed,i=n.shownFuture||0,l=o&&i>=n.future.length;return`
    ${e}
    <div class="drill-grid">
      <section class="drill">
        <div class="hidden-meta">
          <span>标的：${l?`${r.code} ${h(r.name)}`:"已隐藏"}</span>
          <span>时间：${l?h(r.date):"已隐藏"}</span>
          <span>周期：${h(r.periodLabel||J(r.period))}</span>
        </div>
        <h2>这组${h(r.periodLabel||J(r.period))}K线最接近哪种形态？</h2>
        <div class="chart-wrap tall"><canvas id="intraday-chart"></canvas></div>
        ${l?`<p>揭晓：${h(r.pattern)}。出现前更接近${h(r.prior)}。${s?h(s.summary):""}</p>
             <p class="note">${s?h(s.context):""} ${dt(r.period)}</p>
             <p class="note">虚线右侧是随后 ${n.future.length} 根真实${h(r.periodLabel)}K线${r.futureChange==null?"":`，收盘变动 ${r.futureChange>0?"+":""}${r.futureChange}%`}。后市只作对照，形态不保证随后涨跌。</p>`:o?`<p>本题形态：${h(r.pattern)}。${s?h(s.meaning):""}</p>
               <p class="note">后市正在逐根揭晓，已显示 ${i} / ${n.future.length} 根。名称和时间仍隐藏。</p>`:'<p class="note">先看它出现在上涨还是下跌里，再比较实体和影线。周期已经标出，名称和时间先藏着。可用键盘 1 到 4 作答。</p>'}
      </section>
      <section class="drill">
        <h2>作答</h2>
        <div class="choices">
          ${n.choices.map(c=>{let d="choice";return o&&c===r.pattern&&(d+=" correct"),o&&c===n.picked&&c!==r.pattern&&(d+=" wrong"),`<button class="${d}" data-intraday-answer="${h(c)}" ${o?"disabled":""}>${h(c)}</button>`}).join("")}
        </div>
        ${o?`<p>本题形态：${h(r.pattern)}。</p>`:""}
        <div class="actions">
          ${o&&!l?`
            <button class="btn primary" data-intraday-replay="1">下一根</button>
            <button class="btn" data-intraday-replay-all="1">看完后市</button>
          `:""}
          <button class="btn primary" data-next-intraday="1" ${l?"":"disabled"}>下一题</button>
          <button class="btn" data-reset-intraday="1">返回练习首页</button>
        </div>
      </section>
    </div>
  `}function fe(t){const e=t.data||{patterns:[],count:0},n=E(t),r=wt(t),s=t.hideFuture,o=["全部",...e.patterns||[]];return`
    <div class="scoreboard library-meta">
      分时案例 <strong>${e.count||0}</strong> 条，来自真实1分钟、3分钟、5分钟和1小时K线。
      3分钟由1分钟合成。随后涨跌只作对照，不构成投资建议。
    </div>
    ${Mt(t)}
    <div class="layout">
      <aside class="list">
        <div class="filters">
          <select id="intraday-pattern">
            ${o.map(i=>`<option value="${h(i)}" ${i===t.pattern?"selected":""}>${h(i)}</option>`).join("")}
          </select>
        </div>
        <input class="search" id="intraday-search" value="${h(t.query)}" placeholder="搜索代码、名称或形态" />
        <p class="note">当前 ${n.length} 条，第 ${t.page+1} 页</p>
        ${ce(t).map((i,l)=>`
          <button data-intraday-case="${h(i.id)}" class="${r&&i.id===r.id?"active":""}">${h(i.pattern)} · ${h(i.periodLabel)} · ${s?`案例 ${t.page*40+l+1}`:`${h(i.code)} ${h(i.name)}`}</button>
        `).join("")||`<p class="note">${t.loading?"正在读取案例…":"没有符合条件的案例。"}</p>`}
        <div class="actions">
          <button class="btn" data-intraday-page="-1" ${t.page<=0?"disabled":""}>上一页</button>
          <button class="btn" data-intraday-page="1" ${(t.page+1)*40>=n.length?"disabled":""}>下一页</button>
        </div>
      </aside>
      <section class="detail">
        ${r?`
          <h2>${h(r.pattern)}</h2>
          <div class="meta">
            <span class="pill">${h(r.periodLabel)}</span>
            <span class="pill">形态前走势 ${h(r.prior)}</span>
            <span class="pill">${s?"名称和后市已隐藏":`${h(r.code)} ${h(r.name)}`}</span>
            <span class="pill">${s?"时间已隐藏":h(r.date)}</span>
            ${s||r.futureChange==null?"":`<span class="pill ${r.futureChange>0?"up":r.futureChange<0?"down":"flat"}">随后 ${r.futureChange>0?"+":""}${r.futureChange}%</span>`}
          </div>
          <div class="actions">
            <button class="btn ${s?"primary":""}" data-intraday-hide="1">先藏后市</button>
            <button class="btn ${s?"":"primary"}" data-intraday-hide="0">揭晓名称和后市</button>
            <button class="btn" data-intraday-view="home">返回练习首页</button>
          </div>
          <div class="chart-wrap tall"><canvas id="intraday-chart"></canvas></div>
          <p>先看形态出现前是上涨、下跌还是震荡，再看这根或这组K线的实体和影线。名称、时间和随后走势可以先藏起来，自己判断后再揭晓。</p>
          <p class="note">${dt(r.period)}</p>
        `:`
          <h2>分时案例</h2>
          <p>这里收录从真实分钟线和小时线里扫出的日本蜡烛图形态。可按周期和形态筛选。</p>
          <div class="actions"><button class="btn" data-intraday-view="home">返回练习首页</button></div>
          ${t.loading?'<p class="note">正在读取案例…</p>':""}
          ${t.error?`<p class="form-error">${h(t.error)}</p>`:""}
        `}
      </section>
    </div>
  `}const ht="cleared-2026-12-22";localStorage.getItem("kline-trainer-history-version")!==ht&&(localStorage.removeItem("kline-trainer-score"),localStorage.removeItem("kline-trainer-mistakes"),localStorage.setItem("kline-trainer-history-version",ht));const a={tab:"single",lessonId:U[0].id,lessonByTab:{single:U[0].id,combo:Q[0].id},drill:null,drillTheme:"综合",ruleBreaks:0,longDrill:null,library:{status:null,universe:{stocks:[],count:0},query:"",page:0,code:"",stock:null,range:"1y",error:"",loading:!1},cases:{data:{cases:[],markets:[],patterns:[],count:0},market:"全部",pattern:"全部",query:"",id:"",page:0,hideFuture:!0,loading:!1,error:""},intraday:le(),score:he(),mistakes:St("kline-trainer-mistakes",[])};let j=0;const z=document.querySelector("#app");function St(t,e){try{return JSON.parse(localStorage.getItem(t))||e}catch{return e}}function he(){const t=St("kline-trainer-score",null);return t!=null&&t.pattern&&(t!=null&&t.decision)?(t.long||(t.long={asked:0,correct:0}),t.real||(t.real={asked:0,correct:0}),t.intraday||(t.intraday={asked:0,correct:0}),t):{pattern:{asked:(t==null?void 0:t.asked)||0,correct:(t==null?void 0:t.correct)||0},decision:{asked:0,correct:0},long:{asked:0,correct:0},real:{asked:0,correct:0},intraday:{asked:0,correct:0}}}a.score.long||(a.score.long={asked:0,correct:0});a.score.real||(a.score.real={asked:0,correct:0});a.score.intraday||(a.score.intraday={asked:0,correct:0});function W(){localStorage.setItem("kline-trainer-score",JSON.stringify(a.score))}function Kt(){localStorage.setItem("kline-trainer-mistakes",JSON.stringify(a.mistakes.slice(0,30)))}function me(t){return t==="up"?"up":t==="down"?"down":"flat"}function Tt(){return a.tab==="combo"?Q:U}function Lt(){const t=Tt();return t.find(e=>e.id===a.lessonId)||t[0]}function be(t,e,n){const r=[];let s=52;const o=n==="up"?-1:n==="down"?1:0;for(let i=0;i<e;i+=1){const l=i%3===2,c=o===0?(t+i)%2===0?1.3:-1.2:l?-o*(1.2+(t+i)%2*.4):o*(1.7+(t+i)%3*.35),d=s,u=d+c;r.push({o:d,c:u,h:Math.max(d,u)+.8+(t+i)%3*.45,l:Math.min(d,u)-.7-(t+i*2)%3*.4}),s=u}return r}function ge(t,e){const n=t[t.length-1].c-e[0].o;return e.map(r=>({o:r.o+n,h:r.h+n,l:r.l+n,c:r.c+n}))}function ye(t){const e=t[0].o,n=t[t.length-1].c;return n-e>4?"上涨":e-n>4?"下跌":"震荡"}function $e(t){const n=(bt.find(s=>s.includes(t.name))||[]).filter(s=>s!==t.name),r=X.map(s=>s.name).filter(s=>s!==t.name&&!n.includes(s));return Ct([...n,...r]).slice(0,3)}function ve(t,e,n){const r=e==="up"?1:e==="down"?-1:0,s=n?-r:r;return[0,1,2,3,4].map(o=>{const i=s===0?o%2===0?1.1:-1.3:s*(2.2+o%2*.6),l=o===2?-Math.sign(i||1)*.8:0,c=t+i*o,d=c+i+l;return{o:c,c:d,h:Math.max(c,d)+1.1,l:Math.min(c,d)-1.1}})}function at(t){const e=t==="combo"?Q:X,n=e[Math.floor(Math.random()*e.length)],r=be(n.name.length*7+a.score.pattern.asked+a.score.decision.asked,8,n.bias),s=ge(r,gt(n.candles.map(c=>({...c})))),o=Math.random()<.35,i=ve(s[s.length-1].c,n.bias,o),l=[...r,...s];a.drill={mode:t,lesson:n,prior:ye(r),visible:l,future:i,failed:o,choices:Ct([n.name,...$e(n)]),picked:"",decision:ut(),formError:"",review:[],revealed:!1,shownFuture:0},p()}function ut(){return{trend:"",location:"",volume:"",action:"",size:"",stop:"",reason:""}}function Ct(t){const e=[...t];for(let n=e.length-1;n>0;n-=1){const r=Math.floor(Math.random()*(n+1));[e[n],e[r]]=[e[r],e[n]]}return e}function Ft(t){if(!a.drill||a.drill.revealed||a.drill.mode==="decision")return;const e=a.drill;e.picked=t,e.revealed=!0,a.score.pattern.asked+=1,t===e.lesson.name?a.score.pattern.correct+=1:x("形态看错",`把${e.lesson.name}认成了${t}`,"下一题先看它出现在上涨还是下跌里，再比较相近形态的实体和影线。"),W(),p()}function Dt(t){return t==="买入"?"跌破最近低点":t==="卖出或减仓"?"升破最近高点":""}function ke(){var r;const t=document.querySelector("#decision-form");if(!t||!a.drill)return((r=a.drill)==null?void 0:r.decision)||ut();const e=new FormData(t),n={trend:String(e.get("trend")||""),location:String(e.get("location")||""),volume:String(e.get("volume")||""),action:String(e.get("action")||""),size:String(e.get("size")||""),stop:String(e.get("stop")||""),reason:String(e.get("reason")||"").trim()};return a.drill.decision=n,n}function It(t){const e=t.slice(-20),n=Math.max(...e.map(i=>i.h)),r=Math.min(...e.map(i=>i.l)),o=(t[t.length-1].c-r)/Math.max(n-r,1e-4);return o<=.4?"靠近支撑":o>=.6?"靠近压力":"中间位置"}function we(t){return lt(t).label}function jt(t){const e=lt(t);if(e.lastRatio==null)return"这段没有可对照的成交量";const n=e.lastRatio.toFixed(2),r=e.recentRatio==null?"看不清":`${e.recentRatio.toFixed(2)} 倍`;return`最后一根是前10根的 ${n} 倍，最近3根是再往前一段的 ${r}`}function Bt(t){const e=(t[t.length-1].c-t[0].c)/t[0].c*100;return`${e>0?"+":""}${e.toFixed(1)}%`}function xe(t,e){const n=t.slice(-10);return e==="跌破最近低点"?Math.min(...n.map(r=>r.l)):e==="升破最近高点"?Math.max(...n.map(r=>r.h)):null}function mt(t,e){const n=$t(t,{minChange:.06,structure:!0});if(e==="底部反转")return n==="下跌"&&Rt(t);if(e==="突破确认"){const r=t.slice(-21,-1),s=Math.max(...r.map(o=>o.h));return t[t.length-1].c>=s}return!0}function qt(t){return{追涨:"怕错过这一段",没有止损:"觉得这次不会错",止损位置不对:"随手写了一个位置",冲动交易:"方向不清也想动手",下跌中买入:"想抄在更低的位置",卖早:"有一点利润就想走",形态看错:"只看了相近的形状",分时形态看错:"只看了相近的形状",长期趋势看偏:"被最近几根带着走",逆势动作:"想逆着当前结构做",读图不完整:"还没看完位置和量能就下结论",理由不足:"当时只有感觉，没有写下依据"}[t]||"当时没有把理由写清楚"}function K(t){return t!=null&&t.revealed?t.mode!=="decision"&&t.mode!=="real"?!0:(t.shownFuture||0)>=t.future.length:!1}function Me(t){const e=t.decision.action,n=t.future.slice(0,t.shownFuture||0);if(!n.length)return["后市还没揭晓。先一根一根看，不要提前解释涨跌。"];if(e==="观望"){const d=((n[n.length-1].c-t.visible[t.visible.length-1].c)/t.visible[t.visible.length-1].c*100).toFixed(1);return[`已揭晓 ${n.length} 根，这段收盘变动 ${d}%。观望题看的是当时不交易是否说得通，不看有没有错过涨跌。`]}const r=t.visible[t.visible.length-1].c,s=Dt(e),o=xe(t.visible,s),i=n.findIndex(d=>e==="买入"?o!=null&&d.l<o:o!=null&&d.h>o),l=((n[n.length-1].c-r)/r*100).toFixed(1),c=[`已揭晓 ${n.length} 根，相对决策时收盘变动 ${l}%。后市涨跌不改判这题对错。`];return s&&t.decision.stop!==s&&c.push(`你写的是“${t.decision.stop}”。${e}要按“${s}”检查是否看错。`),o==null?c.push("当时没有写出和动作对应的失效位置，后市无法按结构检查。"):i>=0?(c.push(`第 ${i+1} 根后市已经碰到${s} ${o.toFixed(2)}。`),e==="买入"&&i===0&&c.push("买入后的第一天不能卖出。这一根如果已经跌破，说明隔夜风险当时就要算进去。")):c.push(`到目前为止，${s} ${o.toFixed(2)} 还没有被打到。`),c.push("要复盘的是揭晓前有没有把失效条件写清楚，不是事后看方向有没有走对。"),c}function Rt(t){if(!t||t.length<2)return!1;const e=t[t.length-1],n=t[t.length-2],r=Math.max(e.h-e.l,1e-4),s=Math.min(e.o,e.c)-e.l;return e.c>n.c||s>=r*.45}function Se(t){if(!t||t.length<2)return!1;const e=t[t.length-1],n=t[t.length-2],r=Math.max(e.h-e.l,1e-4),s=e.h-Math.max(e.o,e.c);return e.c<n.c||s>=r*.45}function Ke(){const t=a.drill;if(!t||t.revealed||t.mode!=="decision"&&t.mode!=="real")return;const{trend:e,location:n,volume:r,action:s,size:o,stop:i,reason:l}=ke();if(!e||!n||!r||!s||!o||!i){t.formError="趋势、位置、量能、动作、仓位和失效位置都选完，再提交。",p();return}if(l.length<6){t.formError="先写下理由：为什么这样判断，错了怎么办。",p();return}if(s==="观望"&&o!=="不建仓"){t.formError="选择观望时，仓位应选不建仓。",p();return}if(s!=="观望"&&o==="不建仓"){t.formError="已经选择动手时，仓位不能选不建仓。",p();return}const c=t.mode==="real"?t.stock.code:t.lesson.name,d=[`你的选择：${e}，${n}，量能${r}，${s}，${o}，${i}。`];e!==t.prior&&d.push(`趋势和可见段对不上：起点到这段最后收盘变动 ${Bt(t.visible)}，更接近${t.prior}。看的是揭晓前已经走完的这一段，不是虚线后面的涨跌。`);const u=It(t.visible);n!==u&&(d.push(`位置和可见段对不上：收盘更接近${u}。`),x("读图不完整",`${c}的位置被判断成${n}`,"下一题先看最近一段的前低和前高，再决定靠近支撑还是压力。"));const m=t.mode==="real"?we(t.visible):"看不清";(t.mode==="real"?te(r,t.visible):r==="看不清")||(d.push(`量能和可见段对不上：${jt(t.visible)}。按最后一根和最近3根一起看，更接近${m}。`),x("读图不完整",`${c}的量能被判断成${r}`,"下一题同时看最后一根和最近3根，再和前面的成交量比。")),Te(t,s,i)||d.push(Le(t,s));const y=Dt(s);y&&i!==y&&(d.push(i==="没写止损"?"动手前没有写失效位置。T+1 当天不能卖出，这条要先写下来。":`失效位置和动作不一致。${s}时应先看“${y}”。`),x(i==="没写止损"?"没有止损":"止损位置不对",`${c}出现时选择了${s}`,`下一笔${s}前，先写明${y}就承认看错。`)),t.review=d,t.formError="",t.revealed=!0,t.shownFuture=0,t.passed=d.length===1,t.passed?a.ruleBreaks=0:a.ruleBreaks+=1;const k=t.mode==="real"?a.score.real:a.score.decision;k.asked+=1,t.passed&&(k.correct+=1),W(),p()}function nt(t=!1){const e=a.drill;!(e!=null&&e.revealed)||K(e)||(e.shownFuture=t?e.future.length:Math.min(e.future.length,(e.shownFuture||0)+1),p())}function Te(t,e,n){if(e==="观望")return!0;if(t.mode!=="real"){const r=t.lesson.bias;return r==="up"?e==="买入":r==="down"?e==="卖出或减仓":e==="买入"?n==="跌破最近低点":e==="卖出或减仓"?n==="升破最近高点":!1}return t.prior==="上涨"?e==="买入"||e==="卖出或减仓"&&Se(t.visible):t.prior==="下跌"?e==="卖出或减仓"||e==="买入"&&Rt(t.visible):e==="买入"||e==="卖出或减仓"}function Le(t,e){const n=t.mode==="real"?t.stock.code:t.lesson.name;return t.mode!=="real"&&t.lesson.bias==="down"&&e==="买入"?(x("追涨",`${n}出现时选择了买入`,"下一次遇到连续上攻后的转弱形态，先等它是否跌回前高。"),"你选择了买入。这个位置更像追在冲高之后，宜观望或等转弱确认后再考虑卖出或减仓。"):t.mode!=="real"&&t.lesson.bias==="up"&&e==="卖出或减仓"?(x("卖早",`${n}出现时选择了卖出或减仓`,"先看随后K线有没有跌破这根K线低点，再决定是否离场。"),"你选择了卖出或减仓。下跌后的转强结构里卖出，可能卖得过早。"):t.prior==="震荡"&&e==="买入"?(x("冲动交易","方向不清时买入且失效位置不完整","震荡里可以观望；若买入，先写明跌破最近低点就承认看错。"),"你选择了买入。方向不清时，买入前要先写明跌破最近低点。"):t.prior==="下跌"&&e==="买入"?(x("下跌中买入",`${n}的可见段仍接近下跌时买入`,"下跌里买入要看到收回，并写明跌破最近低点就承认看错。"),"你选择了买入。这段可见行情仍接近下跌，最后几根还没有收回，先观望或等止跌结构更清楚。"):t.prior==="上涨"&&e==="卖出或减仓"?(x("卖早",`${n}的可见段仍接近上涨时卖出`,"上涨里减仓要看到转弱，并写明升破最近高点就承认看错。"),"你选择了卖出或减仓。这段可见行情仍接近上涨，还没看到转弱。"):(x("逆势动作",`${n}出现时选择了${e}`,"动作要和形态出现前的趋势位置对得上。"),`你选择了${e}。这个动作和形态出现的位置对不上。`)}function Ce(){a.score={pattern:{asked:0,correct:0},decision:{asked:0,correct:0},long:{asked:0,correct:0},real:{asked:0,correct:0},intraday:{asked:0,correct:0}},a.mistakes=[],a.ruleBreaks=0,W(),Kt(),p()}function x(t,e,n){a.mistakes.unshift({type:t,trigger:e,mood:qt(t),next:n,time:new Date().toLocaleString("zh-CN",{hour12:!1})}),Kt()}function A(t){return t.asked?Math.round(t.correct/t.asked*100):0}function H(){const t=a.score.pattern,e=a.score.decision,n=a.score.long,r=a.score.real,s=a.score.intraday;return`<div class="scoreboard"><span>认形态 <strong>${t.correct}/${t.asked}</strong>，通过率 <strong>${A(t)}%</strong>。决策 <strong>${e.correct}/${e.asked}</strong>，通过率 <strong>${A(e)}%</strong>。真实日K <strong>${r.correct}/${r.asked}</strong>，通过率 <strong>${A(r)}%</strong>。分时形态 <strong>${s.correct}/${s.asked}</strong>，通过率 <strong>${A(s)}%</strong>。长期走势 <strong>${n.correct}/${n.asked}</strong>，通过率 <strong>${A(n)}%</strong>。</span><button class="btn" data-clear-history="1">清空练习记录</button></div>`}function b(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Fe(){const t=Tt(),e=Lt();return`
    <div class="layout">
      <aside class="list">
        ${t.map(n=>`
          <button data-lesson="${n.id}" class="${n.id===e.id?"active":""}">${n.name}</button>
        `).join("")}
      </aside>
      <section class="detail">
        <h2>${e.name}</h2>
        <div class="meta">
          <span class="pill ${me(e.bias)}">${e.biasText}</span>
          <span class="pill">${a.tab==="combo"?"组合形态":"单根K线"}</span>
        </div>
        <div class="chart-wrap"><canvas id="lesson-chart"></canvas></div>
        <p>${e.summary}</p>
        <p>${e.meaning}</p>
        <p class="note">位置：${e.context}</p>
        <p class="note">同一形态也可以放到1分钟、3分钟、5分钟和1小时K线上练。先看出现前的位置，再比较实体和影线。</p>
      </section>
    </div>
  `}function De(){return`
    <div class="guides">
      ${Wt.map(t=>`
        <article class="guide">
          <h2>${t.title}</h2>
          <ul>${t.points.map(e=>`<li>${e}</li>`).join("")}</ul>
        </article>
      `).join("")}
    </div>
  `}function Ie(){if(!a.mistakes.length)return'<section class="drill"><h2>错题本</h2><p>还没有记录。双盲练习里看错形态、追涨、没写止损，以及长期走势看偏，都会记到这里，用来决定下一轮练什么。</p><div class="actions"><button class="btn" data-clear-history="1">清空练习记录</button></div></section>';const t={};a.mistakes.forEach(o=>{t[o.type]=(t[o.type]||0)+1});const e=Object.entries(t).sort((o,i)=>i[1]-o[1]),n=e.map(([o,i])=>`<span class="pill">${o} ${i}</span>`).join(""),r=e[0],s=(r==null?void 0:r[0])==="没有止损"||(r==null?void 0:r[0])==="止损位置不对"?"止损纪律":(r==null?void 0:r[0])==="下跌中买入"?"底部反转":"综合";return`
    <div class="scoreboard meta">${n}<button class="btn" data-clear-history="1">清空练习记录</button></div>
    <p class="note">出现最多的是“${r[0]}”，共 ${r[1]} 次。下一轮可以先练${s}，只改这一条。</p>
    <div class="actions"><button class="btn primary" data-start-real="${s}">按这个重点开始真实日K</button></div>
    <div class="mistake-list">
      ${a.mistakes.map(o=>`
        <article class="mistake">
          <h3>${o.type}</h3>
          <p>触发：${o.trigger}</p>
          <p>当时容易出现的想法：${o.mood||qt(o.type)}</p>
          <p>下次：${o.next}</p>
          <p class="note">${o.time}</p>
        </article>
      `).join("")}
    </div>
  `}function je(){var r;const t=a.drill;if(!t)return`
      ${H()}
      <section class="drill">
        <h2>双盲练习</h2>
        <p>一场训练分四步：先按趋势、位置、量能读图，再写下动作、仓位、失效位置和理由，然后一根一根揭晓后市，最后复盘过程。名称和日期在后市看完前都藏着。后市涨跌不直接算对错。</p>
        ${a.ruleBreaks>=2?`<p class="form-error">已经连续 ${a.ruleBreaks} 笔过程不完整。先停一轮，去错题本看重复出现的那一条。</p>`:""}
        <div class="actions">
          <button class="btn primary" data-start-real="综合">真实日K双盲</button>
          <button class="btn" data-start-real="底部反转">底部反转</button>
          <button class="btn" data-start-real="突破确认">突破确认</button>
          <button class="btn" data-start-real="止损纪律">止损纪律</button>
        </div>
        <div class="actions">
          <button class="btn" data-start="decision">示意决策训练</button>
          <button class="btn" data-start="mixed">只认形态</button>
          <button class="btn" data-start="combo">只练组合</button>
        </div>
        ${a.library.error?`<p class="form-error">${b(a.library.error)}</p>`:""}
      </section>
    `;const e=((r=t.lesson)==null?void 0:r.name)||"",n=t.mode==="decision"||t.mode==="real"?Be(t):`
    <div class="choices">
      ${t.choices.map(s=>{let o="choice";return t.revealed&&s===e&&(o+=" correct"),t.revealed&&s===t.picked&&s!==e&&(o+=" wrong"),`<button class="${o}" data-answer="${s}" ${t.revealed?"disabled":""}>${s}</button>`}).join("")}
    </div>
    ${t.revealed?`<p>本题形态：${e}。</p>`:""}
  `;return`
    ${H()}
    <div class="drill-grid">
      <section class="drill">
        <div class="hidden-meta">
          <span>标的：${K(t)&&t.mode==="real"?`${t.stock.code} ${b(t.stock.name)}`:"已隐藏"}</span>
          <span>日期：${K(t)&&t.mode==="real"?`${t.visible[0].date} 至 ${t.future.at(-1).date}`:"已隐藏"}</span>
          <span>周期：${t.mode==="real"?"真实日K":"日K示意"}</span>
          ${t.theme?`<span>主题：${t.theme}</span>`:""}
        </div>
        ${t.themeNote?`<p class="note">${t.themeNote}</p>`:""}
        <h2>${t.mode==="decision"||t.mode==="real"?"只根据已走出的K线做决定":"这组K线最接近哪种形态？"}</h2>
        <div class="chart-wrap tall"><canvas id="drill-chart"></canvas></div>
        ${K(t)?t.mode==="real"?`<p>揭晓：${t.stock.code} ${b(t.stock.name)}。可见段从 ${t.visible[0].date} 到 ${t.visible.at(-1).date}，这段更接近${t.prior}。</p>
               <p class="note">虚线右侧是随后 ${t.future.length} 个交易日的真实走势，收盘变动 ${t.futureChange}%。先复盘当时的判断，再看后面有没有延续。</p>`:`<p>${t.lesson.summary}</p><p class="note">${t.lesson.context}</p>${t.mode==="decision"?`<p class="note">${t.failed?"这段示意后市没有顺着形态的常见方向走，形态失败也要算进复盘。":"这段示意后市顺着形态的常见方向走，仍不代表实盘一定如此。"}</p>`:`<p>本题形态：${e}。</p>`}`:t.revealed?`<p class="note">后市正在逐根揭晓，已显示 ${t.shownFuture||0} / ${t.future.length} 根。名称和日期仍隐藏。</p>`:`<p class="note">${t.mode==="decision"||t.mode==="real"?"揭晓前不要猜名称。按趋势、位置、量能、K线的顺序看。提交后按 N 或“下一根”逐根揭晓。":"先看它出现在上涨还是下跌里，再比较实体和影线。可用键盘 1 到 4 作答。"}</p>`}
      </section>
      <section class="drill">
        <h2>${t.mode==="decision"||t.mode==="real"?"决策":"作答"}</h2>
        ${n}
        <div class="actions">
          ${t.revealed&&(t.mode==="decision"||t.mode==="real")&&!K(t)?`
            <button class="btn primary" data-replay="1">下一根</button>
            <button class="btn" data-replay-all="1">看完后市</button>
          `:""}
          <button class="btn primary" data-next="1" ${K(t)?"":"disabled"}>下一题</button>
          <button class="btn" data-reset-drill="1">返回练习首页</button>
        </div>
      </section>
    </div>
  `}function R(t,e){return['<option value="">请选择</option>',...t.map(n=>`<option ${n===e?"selected":""}>${n}</option>`)].join("")}function Be(t){if(!t.revealed)return`
      <form class="fields" id="decision-form">
        <label>这段行情更接近
          <select name="trend">
            ${R(["上涨","下跌","震荡"],t.decision.trend)}
          </select>
        </label>
        <label>收盘位置
          <select name="location">
            ${R(["靠近支撑","靠近压力","中间位置"],t.decision.location)}
          </select>
        </label>
        <label>近期量能
          <select name="volume">
            ${R(["放大","缩小","平稳","看不清"],t.decision.volume)}
          </select>
        </label>
        <label>动作
          <select name="action">
            ${R(["观望","买入","卖出或减仓"],t.decision.action)}
          </select>
        </label>
        <label>仓位
          <select name="size">
            ${R(["不建仓","轻仓","半仓"],t.decision.size)}
          </select>
        </label>
        <label>失效位置
          <select name="stop">
            ${R(["跌破最近低点","升破最近高点","没写止损"],t.decision.stop)}
          </select>
        </label>
        <label>理由
          <textarea name="reason" rows="3" placeholder="为什么这样判断，错了怎么办">${b(t.decision.reason)}</textarea>
        </label>
        ${t.formError?`<p class="form-error">${t.formError}</p>`:""}
        <button class="btn primary" type="submit">提交并开始揭晓</button>
      </form>
    `;const e=t.review.map(o=>`<li>${o}</li>`).join("")+(t.passed?"<li>读图、动作、仓位和失效位置都说得通。</li>":"<li>计分只看揭晓前已经走完的这段，后市涨跌不改过程分。</li>"),n=Me(t).map(o=>`<li>${o}</li>`).join(""),r=a.ruleBreaks>=2?"<li>连续两笔过程不完整。先停一轮，回看错题本里重复出现的那一条。</li>":"";return`<div class="report">${K(t)?t.mode==="real"?`<p>揭晓后对照：可见段收盘变动 ${Bt(t.visible)}，更接近${t.prior}。位置更接近${It(t.visible)}。${jt(t.visible)}。</p>`:`<p>揭晓形态：${t.lesson.name}。形态出现前：${t.prior}。</p>`:"<p>决策已记下。后市还在逐根揭晓，先看失效位置有没有被打到。</p>"}<h3>过程复盘</h3><ul>${e}${r}</ul><h3>后市对照</h3><ul>${n}</ul><p class="note">当时理由：${b(t.decision.reason)}</p></div>`}function qe(t){return t==="sh"?"沪市":t==="sz"?"深市":t==="bj"?"北交所":"A股"}function Et(){const t=a.library.status,e=a.library.universe.count||0;if(!t)return'<div class="scoreboard library-meta" id="library-status">练习库还在准备。下载完成后，这里会列出近十年A股前复权日K。</div>';const n=t.total?Math.round(t.done/t.total*100):0,r=t.done>=t.total&&t.total>0;return`
    <div class="scoreboard library-meta" id="library-status">
      近十年A股库：已入库 <strong>${e}</strong> / ${t.total}，
      下载进度 <strong>${t.done}/${t.total}</strong>，
      ${r?"本轮下载已结束":"正在下载"}。
      区间 ${t.beg} 至 ${t.end}，${t.adjust}。
      <div class="progress"><span style="width:${n}%"></span></div>
    </div>
  `}function G(){const t=a.library.query.trim(),e=a.library.universe.stocks||[];if(!t)return e;const n=B(t);return e.filter(r=>B(r.code).includes(n)||B(r.name).includes(n))}function Re(){const t=a.library.page*80;return G().slice(t,t+80)}function Nt(t){return a.library.range==="1y"?t.slice(-250):a.library.range==="3y"?t.slice(-750):t}function Ee(){var r,s,o,i,l;const t=Re(),e=a.library.stock,n=e?Nt(q(e.bars||[])):[];return`
    ${Et()}
    <div class="layout">
      <aside class="list">
        <input class="search" id="library-search" value="${b(a.library.query)}" placeholder="搜索代码或名称，例如 万科" />
        <p class="note">共 ${G().length} 只，当前第 ${a.library.page+1} 页</p>
        ${t.map(c=>`
          <button data-stock="${c.code}" class="${c.code===a.library.code?"active":""}">${c.code} ${b(c.name)}</button>
        `).join("")||'<p class="note">还没有可浏览的股票。下载进行中时可稍后刷新。</p>'}
        <div class="actions">
          <button class="btn" data-page="-1" ${a.library.page<=0?"disabled":""}>上一页</button>
          <button class="btn" data-page="1" ${(a.library.page+1)*80>=G().length?"disabled":""}>下一页</button>
        </div>
      </aside>
      <section class="detail">
        ${e?`
          <h2>${e.code} ${b(e.name)}</h2>
          <div class="meta">
            <span class="pill">${qe((r=e.symbol)==null?void 0:r.slice(0,2))}</span>
            <span class="pill">${e.adjust||"前复权"}</span>
            <span class="pill">${(e.bars||[]).length} 根日K</span>
            <span class="pill">${((o=(s=e.bars)==null?void 0:s[0])==null?void 0:o[0])||""} 至 ${((l=(i=e.bars)==null?void 0:i.at(-1))==null?void 0:l[0])||""}</span>
          </div>
          <div class="actions">
            <button class="btn ${a.library.range==="1y"?"primary":""}" data-range="1y">近1年</button>
            <button class="btn ${a.library.range==="3y"?"primary":""}" data-range="3y">近3年</button>
            <button class="btn ${a.library.range==="10y"?"primary":""}" data-range="10y">近10年</button>
          </div>
          <div class="chart-wrap tall"><canvas id="library-chart"></canvas></div>
          <p class="note">把鼠标移到K线上，可以看开高低收和成交量。这里展示真实前复权日K，只用于看结构和复盘练习，不构成投资建议。</p>
        `:`
          <h2>练习库</h2>
          <p>从左侧选择一只A股，查看近十年前复权日K。库按当前上市股票收录，已退市股票不在当前名单里。</p>
          ${a.library.loading?'<p class="note">正在读取K线…</p>':""}
          ${a.library.error?`<p class="form-error">${a.library.error}</p>`:""}
        `}
        ${e&&n.length===0?'<p class="form-error">这只股票暂时没有可画的K线。</p>':""}
      </section>
    </div>
  `}function Z(){const t=a.cases.data||{cases:[]},e=B(a.cases.query);return(t.cases||[]).filter(n=>a.cases.market!=="全部"&&n.market!==a.cases.market||a.cases.pattern!=="全部"&&n.pattern!==a.cases.pattern?!1:e?[n.code,n.name,n.pattern,n.market,n.date].some(r=>B(r).includes(e)):!0)}function Ot(){const t=Z();return t.find(e=>e.id===a.cases.id)||t[0]||null}function Ne(){const t=a.cases.page*40;return Z().slice(t,t+40)}function Oe(t,e){const n=q(t.bars||[]);return e?n.slice(0,(t.patternIndex||0)+1):n}async function Pe(){a.cases.loading=!0,a.cases.error="";try{a.cases.data=await ne(),a.cases.data.count||(a.cases.error="案例库还没生成。先在项目目录运行 npm run cases。")}catch{a.cases.data={cases:[],markets:[],patterns:[],count:0},a.cases.error="案例库读取失败。"}a.cases.loading=!1}function Ae(){const t=a.cases.data||{markets:[],patterns:[],count:0},e=Z(),n=Ot(),r=a.cases.hideFuture,s=["全部",...t.markets||[]],o=["全部",...t.patterns||[]];return`
    <div class="scoreboard library-meta">
      真实案例 <strong>${t.count||0}</strong> 条，覆盖 ${(t.markets||[]).join("、")||"多个市场"}。
      形态由规则从真实日K里扫出，随后涨跌只作对照，不构成投资建议。
    </div>
    <div class="layout">
      <aside class="list">
        <div class="filters">
          <select id="case-market">
            ${s.map(i=>`<option value="${b(i)}" ${i===a.cases.market?"selected":""}>${b(i)}</option>`).join("")}
          </select>
          <select id="case-pattern">
            ${o.map(i=>`<option value="${b(i)}" ${i===a.cases.pattern?"selected":""}>${b(i)}</option>`).join("")}
          </select>
        </div>
        <input class="search" id="case-search" value="${b(a.cases.query)}" placeholder="搜索市场、代码、名称或形态" />
        <p class="note">当前 ${e.length} 条，第 ${a.cases.page+1} 页</p>
        ${Ne().map((i,l)=>`
          <button data-case="${b(i.id)}" class="${n&&i.id===n.id?"active":""}">${b(i.pattern)} · ${b(i.market)} · ${r?`案例 ${a.cases.page*40+l+1}`:`${b(i.code)} ${b(i.name)}`}</button>
        `).join("")||`<p class="note">${a.cases.loading?"正在读取案例…":"没有符合条件的案例。"}</p>`}
        <div class="actions">
          <button class="btn" data-case-page="-1" ${a.cases.page<=0?"disabled":""}>上一页</button>
          <button class="btn" data-case-page="1" ${(a.cases.page+1)*40>=e.length?"disabled":""}>下一页</button>
        </div>
      </aside>
      <section class="detail">
        ${n?`
          <h2>${b(n.pattern)}</h2>
          <div class="meta">
            <span class="pill">${b(n.market)}</span>
            <span class="pill">形态前走势 ${b(n.prior)}</span>
            <span class="pill">${r?"名称和后市已隐藏":`${b(n.code)} ${b(n.name)}`}</span>
            <span class="pill">${r?"日期已隐藏":b(n.date)}</span>
            ${r||n.futureChange==null?"":`<span class="pill ${n.futureChange>0?"up":n.futureChange<0?"down":"flat"}">随后约8日 ${n.futureChange>0?"+":""}${n.futureChange}%</span>`}
          </div>
          <div class="actions">
            <button class="btn ${r?"primary":""}" data-case-hide="1">先藏后市</button>
            <button class="btn ${r?"":"primary"}" data-case-hide="0">揭晓名称和后市</button>
          </div>
          <div class="chart-wrap tall"><canvas id="case-chart"></canvas></div>
          <p>先看形态出现前是上涨、下跌还是震荡，再看这根或这组K线的实体和影线。名称、日期和随后走势可以先藏起来，自己判断后再揭晓。</p>
          <p class="note">这是扫描到的真实历史片段。形态说明多空力量，不保证随后涨跌。只用于训练，不构成投资建议。</p>
        `:`
          <h2>案例库</h2>
          <p>这里收录从真实日K里扫出的形态案例，覆盖A股和其他市场。可按市场和形态筛选。</p>
          ${a.cases.loading?'<p class="note">正在读取案例…</p>':""}
          ${a.cases.error?`<p class="form-error">${a.cases.error}</p>`:""}
        `}
      </section>
    </div>
  `}function He(){const t=a.longDrill;if(!t)return`
      ${H()}
      ${Et()}
      <section class="drill">
        <h2>长期走势练习</h2>
        <p>从近十年A股库里随机抽出一段周K。名称、代码、日期和后面还没走完的周线都会先藏起来。上升要同时看到区间收高，且后半段高点、低点没有明显走坏；下降相反；其余算震荡。可用键盘 1 上升、2 下降、3 震荡。</p>
        <div class="actions">
          <button class="btn primary" data-start-long="1">开始长期练习</button>
        </div>
        ${a.library.error?`<p class="form-error">${a.library.error}</p>`:""}
      </section>
    `;const e=(t.visible.at(-1).c-t.visible[0].c)/t.visible[0].c*100;return`
    ${H()}
    <div class="drill-grid">
      <section class="drill">
        <div class="hidden-meta">
          <span>标的：${t.revealed?`${t.stock.code} ${t.stock.name}`:"已隐藏"}</span>
          <span>日期：${t.revealed?`${t.visible[0].date} 至 ${t.future.at(-1).date}`:"已隐藏"}</span>
          <span>周期：周K</span>
        </div>
        <h2>这段长期走势更接近哪一种？</h2>
        <div class="chart-wrap tall"><canvas id="long-chart"></canvas></div>
        ${t.revealed?`<p>揭晓：${t.stock.code} ${t.stock.name}。练习段从 ${t.visible[0].date} 到 ${t.visible.at(-1).date}，收盘变动 ${e.toFixed(1)}%。</p>
             <p class="note">虚线右侧是随后 ${t.future.length} 周。先看自己当时对结构的判断，再看后面有没有延续或转折。</p>`:'<p class="note">先看高低点是否抬高或降低，再决定是上升、下降还是震荡。不要猜股票名称。</p>'}
      </section>
      <section class="drill">
        <h2>作答</h2>
        <div class="choices">
          ${["上升","下降","震荡"].map(n=>{let r="choice";return t.revealed&&n===t.answer&&(r+=" correct"),t.revealed&&n===t.picked&&n!==t.answer&&(r+=" wrong"),`<button class="${r}" data-long-answer="${n}" ${t.revealed?"disabled":""}>${n}</button>`}).join("")}
        </div>
        ${t.revealed?`<p>这段可见周K更接近${t.answer}。判断时同时看了区间涨跌，以及后半段高低点有没有抬高或降低。</p>`:""}
        <div class="actions">
          <button class="btn primary" data-next-long="1" ${t.revealed?"":"disabled"}>下一题</button>
          <button class="btn" data-reset-long="1">返回练习首页</button>
        </div>
      </section>
    </div>
  `}async function tt(){const[t,e]=await Promise.all([ee(),ae()]);a.library.status=t,a.library.universe=e}async function _e(t){a.library.code=t,a.library.loading=!0,a.library.error="",p();try{a.library.stock=await ct(t)}catch{a.library.stock=null,a.library.error="这只股票的K线还没下载完成。"}a.library.loading=!1,p()}async function rt(t=a.drillTheme||"综合"){a.drillTheme=t||"综合",a.library.error="",a.tab="drill",await tt();const e=(a.library.universe.stocks||[]).filter(l=>l.bars>=80);if(!e.length){a.library.error="练习库里还没有足够的日K。",p();return}let n=null;for(let l=0;l<36;l+=1){const c=e[Math.floor(Math.random()*e.length)];try{const d=await ct(c.code),u=q(d.bars||[]),m=50,$=10;if(u.length<m+$)continue;const y=u.length-m-$,k=Math.floor(Math.random()*(y+1)),T=u.slice(k,k+m),M=u.slice(k+m,k+m+$),v={stock:d,visible:T,future:M};if(n||(n=v),!mt(T,a.drillTheme))continue;n=v;break}catch{continue}}if(!n){a.library.error="暂时抽不出一段完整的真实日K，请稍后再试。",p();return}const{stock:r,visible:s,future:o}=n,i=((o.at(-1).c-s.at(-1).c)/s.at(-1).c*100).toFixed(1);a.drill={mode:"real",theme:a.drillTheme,themeNote:mt(s,a.drillTheme)?"":"这一题没有抽到对应结构，先按综合题练。",stock:r,prior:$t(s,{minChange:.06,structure:!0}),visible:s,future:o,futureChange:i,decision:ut(),formError:"",review:[],revealed:!1,shownFuture:0,passed:!1},p()}async function st(){a.library.error="",await tt();const t=(a.library.universe.stocks||[]).filter(e=>e.bars>=240);if(!t.length){a.library.error="练习库里还没有足够长的K线。等下载完成一部分后再开始。",p();return}for(let e=0;e<8;e+=1){const n=t[Math.floor(Math.random()*t.length)];try{const r=await ct(n.code),s=Xt(q(r.bars||[])),o=72,i=16;if(s.length<o+i)continue;const l=s.length-o-i,c=Math.floor(Math.random()*(l+1)),d=s.slice(c,c+o),u=s.slice(c+o,c+o+i);a.longDrill={stock:r,visible:d,future:u,answer:yt(d),picked:"",revealed:!1},p();return}catch{continue}}a.library.error="暂时抽不出一段完整的长期走势，请稍后再试。",p()}function Pt(t){const e=a.longDrill;!e||e.revealed||(e.picked=t,e.revealed=!0,a.score.long.asked+=1,t===e.answer?a.score.long.correct+=1:x("长期趋势看偏",`${e.stock.code} 的周K被判断成${t}`,"下次先看高低点是否连续抬高或降低，再判断上升、下降或震荡。"),W(),p())}function ze(){if(!(a.tab==="library"||a.tab==="long")){j&&(clearInterval(j),j=0);return}if(j)return;const e=a.library.status;e&&e.total>0&&e.done>=e.total||(j=setInterval(async()=>{var o,i;const n=`${((o=a.library.status)==null?void 0:o.done)||0}-${a.library.universe.count||0}`;await tt();const r=`${((i=a.library.status)==null?void 0:i.done)||0}-${a.library.universe.count||0}`,s=a.library.status;s&&s.total>0&&s.done>=s.total&&(clearInterval(j),j=0),(a.tab==="library"||a.tab==="long")&&n!==r&&p()},3e3))}function At(){var i,l;const t=document.querySelector("#lesson-chart");t&&I(t,Qt(Lt()),{caption:"前面几根用来交代位置，最后对照形态本身"});const e=document.querySelector("#drill-chart");if(e&&a.drill){const d=a.drill.mode==="decision"||a.drill.mode==="real"?a.drill.shownFuture||0:a.drill.revealed?a.drill.future.length:0,u=d?[...a.drill.visible,...a.drill.future.slice(0,d)]:a.drill.visible;I(e,u,{caption:d?a.drill.mode==="real"?"虚线右侧是正在揭晓的真实后市":"虚线右侧是正在揭晓的示意后市":"标的、日期和后市已隐藏",revealFrom:d?a.drill.visible.length:null,volume:a.drill.mode==="real",showDates:K(a.drill)&&a.drill.mode==="real"})}const n=document.querySelector("#library-chart");if(n&&a.library.stock){const c=Nt(q(a.library.stock.bars||[])),d=((i=c[0])==null?void 0:i.date)||"",u=((l=c.at(-1))==null?void 0:l.date)||"";I(n,c,{caption:`${d} 至 ${u}，前复权日K`,volume:!0,showDates:!0})}const r=document.querySelector("#case-chart");if(r){const c=Ot();if(c){const d=a.cases.hideFuture,u=Oe(c,d);I(r,u,{caption:d?"名称、日期和后市已隐藏":`${c.bars[0][0]} 至 ${c.bars.at(-1)[0]}，真实日K`,revealFrom:d?null:(c.patternIndex||0)+1,volume:u.some(m=>m.v),showDates:!d})}}const s=document.querySelector("#intraday-chart");if(s){const c=a.intraday.drill;if(c){const d=c.revealed&&c.shownFuture||0,u=d?[...c.visible,...c.future.slice(0,d)]:c.visible;I(s,u,{caption:d?`虚线右侧是正在揭晓的随后${c.item.periodLabel}K线`:`${c.item.periodLabel}K线，名称、时间和后市已隐藏`,revealFrom:d?c.visible.length:null,volume:u.some(m=>m.v),showDates:pt(c)})}else{const d=wt(a.intraday);if(d){const u=a.intraday.hideFuture,m=xt(d,u);I(s,m,{caption:u?`${d.periodLabel}K线，名称、时间和后市已隐藏`:`真实${d.periodLabel}K线`,revealFrom:u?null:(d.patternIndex||0)+1,volume:m.some($=>$.v),showDates:!u})}}}const o=document.querySelector("#long-chart");if(o&&a.longDrill){const c=a.longDrill.revealed,d=c?[...a.longDrill.visible,...a.longDrill.future]:a.longDrill.visible;I(o,d,{caption:c?"虚线右侧是揭晓后的随后周K":"名称、日期和后市已隐藏",revealFrom:c?a.longDrill.visible.length:null,volume:!0,showDates:c})}}async function We(){a.intraday.loading=!0,a.intraday.error="";try{a.intraday.data=await re(),a.intraday.data.count||(a.intraday.error="分时案例还没生成。先在项目目录运行 npm run intraday。")}catch{a.intraday.data={cases:[],periods:[],patterns:[],count:0,periodLabels:{}},a.intraday.error="分时案例读取失败。"}a.intraday.loading=!1}function ot(){const t=de(a.intraday);if(!t){a.intraday.error="当前周期还没有可练习的分时案例。",a.intraday.drill=null,p();return}a.intraday.error="",a.intraday.view="home",a.intraday.drill=t,p()}function Ht(t){const e=a.intraday.drill;!e||e.revealed||(e.picked=t,e.revealed=!0,e.shownFuture=0,a.score.intraday.asked+=1,t===e.item.pattern?a.score.intraday.correct+=1:x("分时形态看错",`把${e.item.periodLabel}${e.item.pattern}认成了${t}`,"下一题先看它出现在上涨还是下跌里，再比较相近形态的实体和影线。"),W(),p())}function it(t=!1){const e=a.intraday.drill;e!=null&&e.revealed&&((e.shownFuture||0)>=e.future.length||(e.shownFuture=t?e.future.length:Math.min(e.future.length,(e.shownFuture||0)+1),p()))}function pt(t){return!!(t!=null&&t.revealed&&(t.shownFuture||0)>=t.future.length)}function p(){const t=a.tab==="drill"?je():a.tab==="method"?De():a.tab==="mistakes"?Ie():a.tab==="library"?Ee():a.tab==="long"?He():a.tab==="cases"?Ae():a.tab==="intraday"?ue(a.intraday,H()):Fe();z.innerHTML=`
    <header class="top">
      <div class="brand">
        <h1>K线训练</h1>
        <p>先认单根和组合，再用双盲做决策：藏起标的和后市，按顺序读图并写下理由后再揭晓。红涨绿跌。</p>
      </div>
      <nav class="tabs">
        <button class="tab ${a.tab==="single"?"active":""}" data-tab="single">单根K线</button>
        <button class="tab ${a.tab==="combo"?"active":""}" data-tab="combo">组合形态</button>
        <button class="tab ${a.tab==="intraday"?"active":""}" data-tab="intraday">分时形态</button>
        <button class="tab ${a.tab==="method"?"active":""}" data-tab="method">训练方法</button>
        <button class="tab ${a.tab==="drill"?"active":""}" data-tab="drill">双盲练习</button>
        <button class="tab ${a.tab==="library"?"active":""}" data-tab="library">练习库</button>
        <button class="tab ${a.tab==="cases"?"active":""}" data-tab="cases">案例库</button>
        <button class="tab ${a.tab==="long"?"active":""}" data-tab="long">长期走势</button>
        <button class="tab ${a.tab==="mistakes"?"active":""}" data-tab="mistakes">错题本</button>
      </nav>
    </header>
    ${t}
    <p class="note">训练方法参考公开的双盲训练流程整理，不构成投资建议。形态只说明多空力量，不保证随后涨跌。练习库使用近十年A股前复权行情。案例库使用A股及其他市场的真实日K。分时形态使用真实1分钟、3分钟、5分钟和1小时K线。</p>
  `,At(),ze();const e=document.querySelector("#library-search");e&&a.library.focusSearch&&(e.focus(),e.setSelectionRange(e.value.length,e.value.length),a.library.focusSearch=!1);const n=document.querySelector("#case-search");n&&a.cases.focusSearch&&(n.focus(),n.setSelectionRange(n.value.length,n.value.length),a.cases.focusSearch=!1);const r=document.querySelector("#intraday-search");r&&a.intraday.focusSearch&&(r.focus(),r.setSelectionRange(r.value.length,r.value.length),a.intraday.focusSearch=!1)}z.addEventListener("click",t=>{var w;const e=t.target.closest("[data-tab]");if(e){if((a.tab==="single"||a.tab==="combo")&&(a.lessonByTab[a.tab]=a.lessonId),a.tab=e.dataset.tab,(a.tab==="single"||a.tab==="combo")&&(a.lessonId=a.lessonByTab[a.tab]),a.tab==="library"||a.tab==="long"){tt().then(()=>p());return}if(a.tab==="cases"){Pe().then(()=>p());return}if(a.tab==="intraday"){We().then(()=>p());return}p();return}const n=t.target.closest("[data-intraday-period]");if(n){a.intraday.period=n.dataset.intradayPeriod,a.intraday.id="",a.intraday.page=0,a.intraday.drill&&(a.intraday.drill=null),p();return}const r=t.target.closest("[data-intraday-view]");if(r){a.intraday.view=r.dataset.intradayView,a.intraday.drill=null,p();return}if(t.target.closest("[data-start-intraday]")){ot();return}const s=t.target.closest("[data-intraday-answer]");if(s){Ht(s.dataset.intradayAnswer);return}if(t.target.closest("[data-intraday-replay]")){it(!1);return}if(t.target.closest("[data-intraday-replay-all]")){it(!0);return}if(t.target.closest("[data-next-intraday]")){if(!pt(a.intraday.drill))return;ot();return}if(t.target.closest("[data-reset-intraday]")){a.intraday.drill=null,a.intraday.view="home",p();return}const o=t.target.closest("[data-intraday-page]");if(o){const L=a.intraday.page+Number(o.dataset.intradayPage),C=Math.max(0,Math.ceil(E(a.intraday).length/40)-1);a.intraday.page=Math.min(C,Math.max(0,L)),a.intraday.id="",p();return}const i=t.target.closest("[data-intraday-case]");if(i){a.intraday.id=i.dataset.intradayCase,p();return}const l=t.target.closest("[data-intraday-hide]");if(l){a.intraday.hideFuture=l.dataset.intradayHide==="1",p();return}const c=t.target.closest("[data-case-page]");if(c){const L=a.cases.page+Number(c.dataset.casePage),C=Math.max(0,Math.ceil(Z().length/40)-1);a.cases.page=Math.min(C,Math.max(0,L)),a.cases.id="",p();return}const d=t.target.closest("[data-case]");if(d){a.cases.id=d.dataset.case,p();return}const u=t.target.closest("[data-case-hide]");if(u){a.cases.hideFuture=u.dataset.caseHide==="1",p();return}const m=t.target.closest("[data-page]");if(m){const L=a.library.page+Number(m.dataset.page),C=Math.max(0,Math.ceil(G().length/80)-1);a.library.page=Math.min(C,Math.max(0,L)),p();return}const $=t.target.closest("[data-stock]");if($){_e($.dataset.stock);return}const y=t.target.closest("[data-range]");if(y){a.library.range=y.dataset.range,p();return}const k=t.target.closest("[data-start-real]");if(k){rt(k.dataset.startReal||"综合");return}if(t.target.closest("[data-replay]")){nt(!1);return}if(t.target.closest("[data-replay-all]")){nt(!0);return}if(t.target.closest("[data-start-long]")){st();return}const T=t.target.closest("[data-long-answer]");if(T){Pt(T.dataset.longAnswer);return}if(t.target.closest("[data-next-long]")){if(!((w=a.longDrill)!=null&&w.revealed))return;st();return}if(t.target.closest("[data-reset-long]")){a.longDrill=null,p();return}const M=t.target.closest("[data-lesson]");if(M){a.lessonId=M.dataset.lesson,(a.tab==="single"||a.tab==="combo")&&(a.lessonByTab[a.tab]=a.lessonId),p();return}const v=t.target.closest("[data-start]");if(v){at(v.dataset.start);return}const N=t.target.closest("[data-answer]");if(N){Ft(N.dataset.answer);return}if(t.target.closest("[data-next]")){if(!K(a.drill))return;a.drill.mode==="real"?rt(a.drill.theme||"综合"):at(a.drill.mode||"decision");return}if(t.target.closest("[data-reset-drill]")){a.drill=null,p();return}t.target.closest("[data-clear-history]")&&Ce()});z.addEventListener("change",t=>{if(t.target.id==="case-market"){a.cases.market=t.target.value,a.cases.id="",a.cases.page=0,p();return}if(t.target.id==="case-pattern"){a.cases.pattern=t.target.value,a.cases.id="",a.cases.page=0,p();return}if(t.target.id==="intraday-pattern"){a.intraday.pattern=t.target.value,a.intraday.id="",a.intraday.page=0,p();return}const e=t.target.closest("select");!e||!a.drill||(a.drill.decision[e.name]=e.value)});z.addEventListener("input",t=>{if(t.target.name==="reason"&&a.drill){a.drill.decision.reason=t.target.value;return}if(t.target.id==="case-search"){a.cases.query=t.target.value,a.cases.id="",a.cases.page=0,a.cases.focusSearch=!0,p();return}if(t.target.id==="intraday-search"){a.intraday.query=t.target.value,a.intraday.id="",a.intraday.page=0,a.intraday.focusSearch=!0,p();return}t.target.id==="library-search"&&(a.library.query=t.target.value,a.library.page=0,a.library.focusSearch=!0,p())});z.addEventListener("submit",t=>{t.target.id==="decision-form"&&(t.preventDefault(),Ke())});window.addEventListener("resize",()=>At());window.addEventListener("keydown",t=>{var n,r,s;if(t.target instanceof Element&&t.target.closest("input, select, textarea"))return;const e=t.key.toLowerCase();if(a.tab==="drill"&&a.drill&&!a.drill.revealed&&a.drill.mode!=="decision"&&a.drill.mode!=="real"){const o=Number(e)-1;o>=0&&o<a.drill.choices.length&&Ft(a.drill.choices[o])}if(a.tab==="intraday"&&a.intraday.drill&&!a.intraday.drill.revealed){const o=Number(e)-1;o>=0&&o<a.intraday.drill.choices.length&&Ht(a.intraday.drill.choices[o])}if(a.tab==="long"&&a.longDrill&&!a.longDrill.revealed){const o={1:"上升",2:"下降",3:"震荡"};o[e]&&Pt(o[e])}if((e==="n"||e==="enter")&&a.tab==="drill"&&((n=a.drill)!=null&&n.revealed)){if((a.drill.mode==="decision"||a.drill.mode==="real")&&!K(a.drill)){nt(!1);return}if(!K(a.drill))return;a.drill.mode==="real"?rt(a.drill.theme||"综合"):at(a.drill.mode||"decision")}if((e==="n"||e==="enter")&&a.tab==="long"&&((r=a.longDrill)!=null&&r.revealed)&&st(),(e==="n"||e==="enter")&&a.tab==="intraday"&&((s=a.intraday.drill)!=null&&s.revealed)){if(!pt(a.intraday.drill)){it(!1);return}ot()}});p();
