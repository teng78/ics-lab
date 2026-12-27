import { choice, range, h, type Models } from './model';

export const ch5: Models = {
  '5.5.1':{
    assumptions:'每个进程运行不同的程序，静态版本互不共享。动态版本共用所有相同的只读代码页，私有数据均已写入。忽略页表等额外开销。',
    inputs:[range('进程',1,12,4,'个'),range('相同代码',1,32,12,'页'),range('每份私有数据',1,12,2,'页')],
    compute:([n,code,data])=>{
      const original=n*(code+data), shared=code+n*data;
      return {
        caption:'动态版本的实际物理页，蓝色代码只计一次',
        cells:[{label:'共享代码',value:code+' 页',state:'active'},...Array.from({length:n},(_,i)=>({label:'进程 '+(i+1)+' 私有',value:data+' 页'}))],
        steps:[
          ['静态合计',original+' 页',n+' 份代码和数据。'],
          ['动态合计',shared+' 页','一份代码，另有 '+n*data+' 页私有数据。'],
          ['共省',original-shared+' 页','省 '+(n-1)+' 份相同代码。'],
        ],
        note:'每个进程仍能看到 '+(code+data)+' 页映射。相同代码的多份虚拟映射只占一份物理空间。',
      };
    },
    try:'把进程数调成 1，看看还有没有重复代码可省。',
  },
  '5.5.2':{
    assumptions:'本例立即绑定，库内 draw 的相对偏移为 0320H。每个阶段仅在上一阶段成功时执行。',
    inputs:[choice('启动条件',['齐全','缺解释器','缺必要库','缺 draw']),choice('库装载基准',['6000H','9000H','C000H'])],
    compute:([fault,b])=>{
      const base=[0x6000,0x9000,0xc000][b], target=h(base+0x320,4);
      const reached=(stage:number)=>fault===0||stage<fault;
      const why=['所有启动条件已满足。','内核找不到指定的解释器。','解释器已启动，但找不到所需的库。','能映射库，立即绑定时却找不到对应的 draw。'][fault];
      return {
        cells:['找解释器','映射依赖','绑定 draw','程序入口'].map((label,i)=>({label,value:reached(i+1)?'通过':fault===i+1?'停在这里':'未执行',state:reached(i+1)?'ok':fault===i+1?'warn':'muted'})),
        steps:[
          ['解释器',reached(1)?'已启动':'缺失','内核查看 PT_INTERP。'],
          ['库基准',reached(2)?h(base,4):'未映射','解释器按必要依赖查找。'],
          ['地址槽',reached(3)?target:'未填入','符号存在时，基准加 0320H。'],
          ['控制权',fault?'停在入口前':'转到程序入口',why],
        ],
        note:fault?'这次启动还没有运行到 main。':'draw 的本次入口为 '+target+'。换一个装载基准，观察地址槽变化。',
        caution:!!fault,
      };
    },
    try:'试一次文件能打开却找不到函数的情况，和缺库比较。',
  },
  '5.5.3':{
    assumptions:'只数显式借用，不推断操作系统何时实际解除映射。已有借用时，同一插件已经可用，打开失败表示本次请求的另一个文件缺失。',
    inputs:[range('已有借用',0,4,1,'份'),choice('本次请求',['正常导出','文件缺失','缺导出符号','接口不合'])],
    compute:([n,err])=>{
      const success=err!==1, opened=success?n+1:n;
      const state=['调用并完成','未查找','找不到名字','版本不兼容'][err];
      return {
        table:{headers:['时刻','动作','直接引用数'],rows:[
          ['开始','其他任务',n],['打开',success?'获得句柄':'未取得新句柄',opened],
          ['检查接口',state,opened],['离开分支',success?'归还本次借用':'没有新句柄可还',n],
        ],active:err?[err===1?1:2]:[3]},
        steps:[['dlopen',success?'成功':'失败','仅成功打开才增加一份借用。'],['使用',state,'符号和接口都满足时才调用。'],['回到编辑器',n+' 份','其他任务的借用不受本次失败影响。']],
        note:err?'可选导出没有执行，仍可返回编辑器继续工作。':n?'仍有其他借用，不能把整个插件当成已卸载。':'直接引用已归零。是否解除映射还与其他依赖有关。',caution:!!err,
      };
    },
    try:'查找失败时，为什么还得走一次关闭步骤？',
  },
  '5.5.4':{
    assumptions:'内部目标偏移 0185H，下一条指令偏移 0105H。本模块 GOT 槽偏移 0300H，外部函数在另一个模块的偏移为 0200H。按经典延迟绑定推演。',
    inputs:[choice('本模块',['2000H','5000H']),choice('外部模块',['9000H','A000H']),choice('时刻',['调用前','首次调用','第二次'],1)],
    compute:([a,b,t])=>{
      const local=a?0x5000:0x2000, ext=(b?0xa000:0x9000)+0x200;
      const next=local+0x105, inner=local+0x185, slot=local+0x300;
      return {
        table:{headers:['比较','这次的地址','相对下一条的距离'],rows:[
          ['内部目标',h(inner),h(inner-next)],['GOT 槽自身',h(slot),h(slot-next)],['外部真实入口',h(ext),h(ext-next)],
        ],active:[1]},
        steps:[
          ['内部位移',h(inner-next),h(inner)+' − '+h(next)+'。'],
          ['槽地址',h(slot),'它随本模块一起平移。'],
          ['槽内容',t?h(ext):'指向解析路径',t===1?'本次解析后更新。':t?'复用上次绑定结果。':'尚未填入真实入口。'],
          ['本次进解析器',t===1?'1 次':'0 次',['尚未调用。','本次用名字找地址。','根据已填的槽转移。'][t]],
        ],
        note:'表中给出的外部真实地址供对照。代码相对找到的是自己的槽，因此两个模块可以分别移动。',
      };
    },
    try:'记下第一次调用，再只改本模块基准。哪两个距离没有变？',
  },
  '5.6.1':{
    assumptions:'两个调用文件分别算 area(2)、area(3) 和 area(4)。面积为边长的平方。包装函数只记一次并转发，模型发现回到自身时立即停下。',
    inputs:[choice('a.c 测试头',['关闭','启用'],1),choice('b.c 测试头',['关闭','启用']),choice('包装体内的宏',['关闭','误启用'])],
    compute:([a,b,self])=>{
      const name=(v:number)=>v?'counted_area':'area';
      const count=2*a+b, loop=!!self&&count>0;
      return {
        table:{headers:['翻译单元','原调用','展开后的名字'],rows:[
          ['a.c','area(2)、area(3)',name(a)],['b.c','area(4)',name(b)],['包装文件','area(side)',name(self)],
        ],active:loop?[2]:[a?0:-1,b?1:-1].filter(i=>i>=0)},
        steps:[
          ['改道',count+' 处','只数两个调用方。'],
          ['包装出口',name(self),self?'转发又找到了包装自己。':'原实现保留原名。'],
          ['完成记录',loop?'停止推演':count+' 次','需要能从包装回到原函数。'],
          ['结果总和',loop?'无法完成':29,'正常路径为 4 + 9 + 16。'],
        ],
        note:loop?'发现包装循环。把包装体移到未启用宏的文件再试。':self?'这次没有调用经过包装，但包装体的转发仍有问题。':'已展开的函数名仅在对应翻译单元变化。',caution:loop,
      };
    },
    try:'两个调用文件都关掉宏，再打开其中一个，谁会进入统计？',
  },
  '5.6.2':{
    assumptions:'自有的两个调用点均求 area(3)。甲保留未定义引用。乙可选择不同生成形式。包装正常转发一次。',
    inputs:[range('甲执行',1,10,8,'次'),range('乙执行',1,10,3,'次'),choice('乙的形态',['外部未定义','已直接解析','内联乘法'],1),choice('链接包装',['关闭','开启'],1)],
    compute:([a,b,shape,on])=>{
      const first=on?a:0, second=on&&shape===0?b:0, count=first+second;
      return {
        table:{headers:['调用点','最终去向','执行次数','包装记录'],rows:[
          ['甲',first?'__wrap_area → area':'area',a,first],['乙',second?'__wrap_area → area':shape===2?'直接乘法':'area',b,second],
        ],active:[first?0:-1,second?1:-1].filter(i=>i>=0)},
        steps:[['完整计算',a+b+' 次','两处都完成面积计算。'],['日志次数',count,first+' + '+second+'。'],['原函数执行',a+(shape===2?0:b),'内联的乘法不再调用原函数。'],['面积合计',(a+b)*9,'每次计算结果都是 9。']],
        note:'统计次数要按实际执行的路径累加。'+(shape===2?'乙完成了计算，但它没有函数调用。':'乙是否能改道，取决于链接时还有没有对应的未定义引用。'),
      };
    },
    try:'只改变乙的形态，观察面积合计和两种计数。',
  },
  '5.6.3':{
    assumptions:'只模拟自有 area(5) 的抽象候选表。两个实现均可见、签名一致，包装成功转发。内联路径直接完成乘法。',
    inputs:[choice('调用方式',['动态查找','静态直达','内联乘法']),choice('候选次序',['包装在先','原实现在先']),range('调用请求',1,12,4,'次')],
    compute:([kind,order,n])=>{
      const wrapped=!kind&&!order;
      return {
        caption:'一次请求实际经过的环节',
        cells:[{label:'入口',value:kind===2?'乘法':'area(5)',state:'active'},{label:'候选表',value:kind?'不查':order?'原实现优先':'包装优先',state:kind?'muted':'active'},{label:'统计员',value:wrapped?'记一次':'未经过',state:wrapped?'ok':'muted'},{label:'结果',value:25,state:'ok'}],
        steps:[['计算请求',n,'相同输入重复执行。'],['日志条数',wrapped?n:0,wrapped?'统计后交给下一位。':'没有经过包装入口。'],['原函数执行',kind===2?0:n,'单独区分函数调用和内联计算。'],['结果合计',25*n,'每次 5 × 5。']],
        note:kind?'调用路径已经确定，候选次序在这里不起作用。':wrapped?'先记一次，再由后续的原实现接手。':'先匹配到原实现，不再向后查找包装。',
      };
    },
    try:'保持结果合计不变，能制造几种不同的零日志情形？',
  },
};
