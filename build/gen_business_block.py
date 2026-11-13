#!/usr/bin/env python3
"""生成 domain/business.json —— 商务术语补丁块。

来源三路：
  1. 手工缩写表（商务/技术常见缩写，封闭集，可穷举）
  2. 复合词自动拆解（用 base_en 已知词做 DP 切分，拆得开就自动建映射）
  3. 语料高频缺口（未命中且拆不开的，按类型标注：PROPER / ROLE / IDENT / UNKNOWN）

设计：这块是「补丁」，不是主表。base_en 能覆盖的绝不在这里重复；
这里只放 HowNet 缺的、但商务语料高频的。
"""
import json
import os
import re
import glob
import collections

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORPUS = '/Coze/Drive/岚客/所有对话/主对话/GroupMemBench/repo/data/final/*/*.json'
QRES = '/Coze/Drive/岚客/所有对话/主对话/GroupMemBench/repo/results/v661_*.jsonl'


def load(p):
    return json.load(open(os.path.join(OUT, p), encoding='utf-8'))


base_en = load('lexicon/base_en.json')['entries']
base_zh = load('lexicon/base_zh.json')['entries']
morph = load('lexicon/morphology.json')
closed = load('lexicon/closed_class.json')['classes']
dt = load('lexicon/datetime.json')

KNOWN = set(base_en) | set(base_zh)
for cls in closed.values():
    KNOWN |= set(cls)
for k in ['weekdays', 'weekday_abbr', 'months', 'month_abbr', 'relative', 'units', 'placeholders']:
    KNOWN |= set(dt.get(k, []))

IRREGULAR = morph['irregular']
SUFFIX_RULES = morph['suffix_rules']


def undouble(s):
    if len(s) >= 2 and s[-1] == s[-2] and s[-1] not in 'aeiou':
        return s[:-1]
    return None


def candidates(w):
    """生成词形还原候选（不含自身）"""
    out = []
    if w in IRREGULAR:
        out.append(IRREGULAR[w])
    for r in SUFFIX_RULES:
        suf = r['suffix']
        if not w.endswith(suf) or len(w) - len(suf) < r['min_stem']:
            continue
        stem = w[:-len(suf)] + r['repl']
        out.append(stem)
        if r.get('add_e'):
            out.append(stem + 'e')
        if r.get('undouble'):
            u = undouble(stem)
            if u:
                out.append(u)
                if r.get('add_e'):
                    out.append(u + 'e')
    return out


def resolve(w):
    """返回 (原形, 来源) 或 (None, None)"""
    if w in KNOWN:
        return w, 'base'
    for c in candidates(w):
        if c in KNOWN:
            return c, 'morph'
    return None, None


def split_compound(w):
    """DP 找最优切分（最少段数），每段必须是已知词且长度≥3"""
    n = len(w)
    if n < 6:
        return None
    INF = 99
    best = [INF] * (n + 1)
    prev = [-1] * (n + 1)
    best[0] = 0
    for i in range(n):
        if best[i] == INF:
            continue
        for j in range(i + 3, min(n, i + 14) + 1):
            seg = w[i:j]
            if seg in KNOWN and best[i] + 1 < best[j]:
                best[j] = best[i] + 1
                prev[j] = i
    if best[n] == INF or best[n] < 2:
        return None
    parts = []
    cur = n
    while cur > 0:
        p = prev[cur]
        parts.append(w[p:cur])
        cur = p
    return list(reversed(parts))


# ------------------------------------------------------------ 手工缩写表
ABBR = {
    # 项目/流程
    'spec': 'specification', 'specs': 'specification',
    'req': 'requirement', 'reqs': 'requirement',
    'doc': 'document', 'docs': 'document',
    'impl': 'implementation', 'implement': 'implementation',
    'dev': 'development', 'prod': 'production',
    'env': 'environment', 'envs': 'environment',
    'config': 'configuration', 'configs': 'configuration',
    'dept': 'department', 'org': 'organization',
    'mgr': 'manager', 'mgmt': 'management',
    'admin': 'administration', 'ops': 'operations',
    'eng': 'engineering', 'dataeng': 'data engineering',
    'qa': 'quality assurance', 'uat': 'user acceptance testing',
    'sre': 'site reliability engineering',
    'poc': 'proof of concept', 'pilot': 'pilot',
    'mvp': 'minimum viable product',
    'dri': 'directly responsible individual',
    'sme': 'subject matter expert',
    # 商务/财务
    'aml': 'anti-money laundering',
    'kyc': 'know your customer',
    'esg': 'environmental social governance',
    'ehr': 'electronic health record',
    'emr': 'electronic medical record',
    'roi': 'return on investment',
    'kpi': 'key performance indicator', 'kpis': 'key performance indicator',
    'sla': 'service level agreement', 'slas': 'service level agreement',
    'slo': 'service level objective',
    'eta': 'estimated time of arrival',
    'po': 'purchase order', 'pos': 'purchase order',
    'nda': 'non-disclosure agreement',
    'mou': 'memorandum of understanding',
    'rfp': 'request for proposal',
    'rfq': 'request for quotation',
    'sow': 'statement of work',
    'capex': 'capital expenditure', 'opex': 'operating expense',
    'p&l': 'profit and loss', 'ebitda': 'earnings before interest taxes depreciation and amortization',
    'arr': 'annual recurring revenue', 'mrr': 'monthly recurring revenue',
    'cac': 'customer acquisition cost', 'ltv': 'lifetime value',
    'dso': 'days sales outstanding', 'dpo': 'days payable outstanding',
    'fiscal': 'fiscal', 'fy': 'fiscal year', 'q1': 'first quarter',
    'q2': 'second quarter', 'q3': 'third quarter', 'q4': 'fourth quarter',
    # 技术
    'api': 'application programming interface', 'apis': 'application programming interface',
    'sdk': 'software development kit',
    'ui': 'user interface', 'ux': 'user experience',
    'ci': 'continuous integration', 'cd': 'continuous delivery',
    'db': 'database', 'sql': 'structured query language',
    'http': 'hypertext transfer protocol', 'https': 'hypertext transfer protocol secure',
    'url': 'uniform resource locator', 'uri': 'uniform resource identifier',
    'id': 'identifier', 'ids': 'identifier', 'uuid': 'universally unique identifier',
    'auth': 'authentication', 'authz': 'authorization',
    'repo': 'repository', 'repos': 'repository',
    'infra': 'infrastructure',
    'k8s': 'kubernetes', 'vm': 'virtual machine', 'vms': 'virtual machine',
    'iam': 'identity and access management',
    'sso': 'single sign-on',
    'vpn': 'virtual private network',
    'ssl': 'secure sockets layer', 'tls': 'transport layer security',
    'gpu': 'graphics processing unit', 'cpu': 'central processing unit',
    'ram': 'random access memory', 'ssd': 'solid state drive',
    'etl': 'extract transform load', 'elt': 'extract load transform',
    'bi': 'business intelligence', 'ml': 'machine learning', 'ai': 'artificial intelligence',
    'llm': 'large language model', 'llms': 'large language model',
    'rag': 'retrieval augmented generation',
    'nlp': 'natural language processing',
    'ocr': 'optical character recognition',
    'pdf': 'portable document format', 'csv': 'comma separated values',
    'json': 'javascript object notation', 'xml': 'extensible markup language',
    'html': 'hypertext markup language', 'css': 'cascading style sheets',
    'js': 'javascript', 'ts': 'typescript', 'py': 'python',
    # 时间
    'eod': 'end of day', 'eow': 'end of week', 'eom': 'end of month',
    'eoq': 'end of quarter', 'eoy': 'end of year',
    'cob': 'close of business', 'coe': 'close of escrow',
    'asap': 'as soon as possible', 'tbd': 'to be determined', 'tbc': 'to be confirmed',
    'wrt': 'with respect to', 'aka': 'also known as', 'ie': 'that is', 'eg': 'for example',
    # 口语
    'yep': 'yes', 'yeah': 'yes', 'yup': 'yes', 'nope': 'no',
    'thx': 'thanks', 'pls': 'please', 'plz': 'please',
    'btw': 'by the way', 'fyi': 'for your information',
    'imo': 'in my opinion', 'imho': 'in my humble opinion',
    'tbh': 'to be honest', 'afaik': 'as far as i know',
    'lol': 'laughing out loud', 'ok': 'okay', 'okay': 'okay',
}

# ------------------------------------------------------------ 语料统计
print('[1] 统计语料与题干未命中')
STOP = set('''what is are was were the a an of for in on at to that this with and or by how which
who when where why do does did be been being it its as from has have had will would should can
could not no we you they he she i me my our your their them us all any some more most other
such only own same so than too very just also now then there here about into over after before
between during through under again further once if but because while'''.split())

corpus_toks = collections.Counter()
for f in glob.glob(CORPUS):
    d = json.load(open(f))
    if not isinstance(d, dict):
        continue
    for proj, msgs in d.items():
        if not isinstance(msgs, list):
            continue
        for m in msgs:
            if not isinstance(m, dict):
                continue
            body = m.get('content') or ''
            if not isinstance(body, str):
                continue
            for w in re.findall(r"[A-Za-z][A-Za-z\-']+", body):
                w = w.lower()
                if w in STOP or len(w) < 3:
                    continue
                corpus_toks[w] += 1

q_toks = collections.Counter()
for f in glob.glob(QRES):
    for line in open(f):
        line = line.strip()
        if not line:
            continue
        try:
            d = json.loads(line)
        except Exception:
            continue
        for w in re.findall(r"[A-Za-z][A-Za-z\-']+", d.get('query') or ''):
            w = w.lower()
            if w in STOP or len(w) < 3:
                continue
            q_toks[w] += 1

print(f'    语料词型 {len(corpus_toks)}  题干词型 {len(q_toks)}')


def classify(w):
    if w in ABBR:
        return 'ABBR'
    r, src = resolve(w)
    if r:
        return 'MORPH'
    if split_compound(w.replace('-', '')):
        return 'COMPOUND'
    if re.search(r'agent$', w):
        return 'ROLE'
    if re.search(r'(sharepoint|jira|confluence|slack|teams|github|servicenow|snowflake|databricks)', w):
        return 'PROPER'
    if re.search(r'^msg_|_id$|^[a-z]{1,3}\d+$', w):
        return 'IDENT'
    return 'UNKNOWN'


print('[2] 分类未命中词')
corpus_miss = {w: c for w, c in corpus_toks.items() if not resolve(w)[0]}
q_miss = {w: c for w, c in q_toks.items() if not resolve(w)[0]}

stat = collections.Counter()
buckets = collections.defaultdict(list)
for w, c in corpus_miss.items():
    k = classify(w)
    stat[k] += 1
    buckets[k].append((w, c))
for w, c in q_miss.items():
    k = classify(w)
    stat['Q_' + k] += 1

for k in sorted(stat):
    print(f'    {k:12s} {stat[k]}')

# ------------------------------------------------------------ 复合词自动拆解
print('[3] 复合词自动拆解')
compounds = {}
for w, c in list(corpus_miss.items()) + list(q_miss.items()):
    if w in compounds:
        continue
    parts = split_compound(w.replace('-', ''))
    if parts:
        sems = []
        for p in parts:
            r, _ = resolve(p)
            if r and r in base_en:
                sems.extend(base_en[r])
        if sems:
            compounds[w] = {'parts': parts, 'sememes': sorted(set(sems))}
print(f'    拆出 {len(compounds)} 个复合词')

# ------------------------------------------------------------ 专名/角色/标识
print('[4] 收集专名/角色/标识')
roles, propers, idents, unknowns = [], [], [], []
for k, target in [('ROLE', roles), ('PROPER', propers), ('IDENT', idents)]:
    for w, c in sorted(buckets.get(k, []), key=lambda x: -x[1]):
        if c >= 2:
            target.append(w)
for w, c in sorted(buckets.get('UNKNOWN', []), key=lambda x: -x[1]):
    if c >= 5:
        unknowns.append({'w': w, 'n': c})

# ------------------------------------------------------------ 落盘
print('[5] 落盘')
obj = {
    'block': 'domain/business',
    'version': '1.0',
    'depends': ['lexicon/base_en', 'lexicon/morphology'],
    'kind': 'domain_patch',
    'note': '只放 HowNet 缺的商务高频词；base_en 能覆盖的不重复。拆解/还原都由 loader 复用规则，这里存结果快照。',
    'abbr': ABBR,
    'compounds': compounds,
    'proper_nouns': propers,
    'roles': roles,
    'identifiers': idents,
    'unresolved': unknowns[:2000],
    'stats': {
        'abbr': len(ABBR),
        'compounds': len(compounds),
        'proper_nouns': len(propers),
        'roles': len(roles),
        'identifiers': len(idents),
        'unresolved': len(unknowns),
    },
}
p = os.path.join(OUT, 'domain/business.json')
raw = json.dumps(obj, ensure_ascii=False, indent=1)
open(p, 'w', encoding='utf-8').write(raw)
print(f'  → domain/business.json  {len(raw) / 1024 / 1024:.2f} MB')
print()
print('=== 仍未解决 Top30（需要人工或后续规则）===')
for x in unknowns[:30]:
    print(f'  {x["w"]:24s} {x["n"]}')
