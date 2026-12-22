def integrate(s,d):
    def e(a,b,n=1):
        nonlocal s
        if s.count(a)!=n: raise ValueError((s.count(a),n,a[:120]))
        s=s.replace(a,b)
    hook='function sculpt104(dest,s,mm=s.side104){'
    e(hook,(d/'shell76.js').read_text()+hook,2)
    op='widen104(dest,mm);form4Apply(dest,s);'
    e(op,op+'seatLift76(dest);',2)
    e('const target=deep111?8.24:4.26;', 'const target=4.26;',2)
    e("mode:deep111?'reference':'shallow'", "mode:'clearance76',targetDepth:target,maxLiftX:5.45",2)
    e('Ashe-3018-W0-r1','Ashe-3018-W0-P76A',2)
    e('W0-P7-AS1','W0-P76A-AS1')
    e('3018-P7-AS1','3018-P76A-AS1',2)
    e('P7.5-G','P7.6-A',3)
    e('导出头壳<span>原宽','导出头壳<span>76A 同包配对')
    e('艾希式 · 原宽深底','艾希式 · 76A 外移扣座')
    e('艾希式原宽','艾希式 76A')
    e('头壳原宽','76A 扣座局部外移，前后壳须同包配对')
    e('已读取草稿，保留原宽','已读取草稿，使用新版扣座')
    e('原宽 3018','76A 3018',2)
    e('原宽艾希式','76A 艾希式')
    e('Ashe-3018-W0-back-FDM2-preflight','Ashe-3018-W0-P76A-back-FDM2-preflight')
    e('Ashe-3018-W0-preflight','Ashe-3018-W0-P76A-preflight')
    return s
