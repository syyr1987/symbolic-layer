#!/usr/bin/env python3
"""第二轮补丁：补语料扫描暴露的缩写 / 专名 / 义原校准。

三条线：
  1. 缩写（封闭集，可穷举）
  2. 专名（人名、产品名、标准名）
  3. 义原校准（HowNet 原始义原偏了的常用词，用 base_zh 正确锚点覆盖）
"""
import json
import os

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(OUT, 'domain/business.json')
biz = json.load(open(p, encoding='utf-8'))
se = set(json.load(open(os.path.join(OUT, 'core/sememes.json')))['entries'].keys())

# ---------------------------------------------------------------- 缩写
ABBR2 = {
    'wo': 'work order', 'wos': 'work order',
    'hris': 'human resources information system',
    'mes': 'manufacturing execution system',
    'tms': 'trial management system',
    'ctms': 'clinical trial management system',
    'lims': 'laboratory information management system',
    'comms': 'communications', 'comm': 'communication',
    'temp': 'temporary', 'tmps': 'temporary',
    'e2e': 'end to end', 'e2es': 'end to end',
    'idv': 'identity verification',
    'reps': 'representatives', 'rep': 'representative',
    'biostats': 'biostatistics', 'stats': 'statistics',
    'param': 'parameter', 'params': 'parameter',
    'cert': 'certificate', 'certs': 'certificate',
    'dst': 'daylight saving time',
    'rec': 'reconciliation', 'recs': 'reconciliation',
    'ia': 'internal audit',
    'plc': 'programmable logic controller', 'plcs': 'programmable logic controller',
    'vcs': 'version control system',
    'iac': 'infrastructure as code',
    'pr': 'pull request', 'prs': 'pull request',
    'itops': 'it operations', 'devops2': 'development operations',
    'medrec': 'medication reconciliation',
    'psi': 'patient safety indicator',
    'fp': 'financial planning',
    'loto': 'lock out tag out',
    'obx': 'observation result segment', 'obr': 'observation request segment',
    'loinc': 'logical observation identifiers names and codes',
    'onc': 'oncology',
    'sme': 'subject matter expert', 'smes': 'subject matter expert',
    'pmo': 'project management office',
    'bpm': 'business process management',
    'rpa': 'robotic process automation',
    'mlops': 'machine learning operations',
    'dataops': 'data operations',
    'secops': 'security operations',
    'finops': 'financial operations',
    'revops': 'revenue operations',
    'hr': 'human resources', 'hrbp': 'human resources business partner',
    'tprm': 'third party risk management',
    'bcp': 'business continuity plan', 'drp': 'disaster recovery plan',
    'rto': 'recovery time objective', 'rpo': 'recovery point objective',
    'cia': 'confidentiality integrity availability',
    'soc': 'system and organization controls',
    'iso': 'international organization for standardization',
    'nist': 'national institute of standards and technology',
    'owasp': 'open web application security project',
    'sast': 'static application security testing',
    'dast': 'dynamic application security testing',
    'sca': 'software composition analysis',
    'sbom': 'software bill of materials',
    'wfh': 'work from home', 'pto': 'paid time off',
    'fte': 'full time equivalent', 'hc': 'headcount',
    'qbr': 'quarterly business review', 'mbr': 'monthly business review',
    'abm': 'account based marketing', 'tam': 'total addressable market',
    'sam': 'serviceable addressable market', 'som': 'serviceable obtainable market',
    'acv': 'annual contract value', 'tcv': 'total contract value',
    'nrr': 'net revenue retention', 'grr': 'gross revenue retention',
    'dau': 'daily active users', 'mau': 'monthly active users',
    'gmv': 'gross merchandise value', 'arpu': 'average revenue per user',
    'cogs': 'cost of goods sold', 'sga': 'selling general and administrative',
    'fcf': 'free cash flow', 'wacc': 'weighted average cost of capital',
    'irr': 'internal rate of return', 'npv': 'net present value',
}
biz['abbr'].update(ABBR2)

# ---------------------------------------------------------------- 专名
PROPER2 = [
    'raj', 'maria', 'alex', 'maya', 'alice', 'bob', 'carol', 'dave', 'emma',
    'cameo', 'gremlin', 'openai', 'anthropic', 'loinc', 'snomed', 'icd10',
    'obx', 'obr', 'rcp', 'station4', 'fwlink', 'sharepoint', 'teams',
    'onedrive', 'outlook', 'excel', 'powerbi', 'tableau', 'looker',
    'snowflake', 'bigquery', 'redshift', 'kafka', 'spark', 'airflow',
    'dbt', 'fivetran', 'segment', 'amplitude', 'mixpanel',
]
biz['proper_nouns'] = sorted(set(biz.get('proper_nouns', []) + PROPER2))

# ---------------------------------------------------------------- 义原校准
# HowNet 英文义原经常偏（tie → Europe|欧洲，train → LandVehicle|车）。
# 这里只校准语料高频 + 明显偏掉的，义原从 base_zh 正确锚点借。
CALIBRATE = {
    # 动词
    'train': ['education|教育', 'teach|教'],
    'training': ['education|教育', 'teach|教'],
    'tie': ['HaveContest|较量'],
    'tied': ['HaveContest|较量'],
    'validate': ['check|查', 'prove|证明'],
    'validated': ['check|查', 'prove|证明'],
    'validation': ['check|查', 'prove|证明'],
    'valid': ['correct|正确', 'effective|有效'],
    'validator': ['human|人', 'check|查'],
    'review': ['look|看', 'estimate|评估'],
    'reviewed': ['look|看', 'estimate|评估'],
    'confirm': ['admit|承认'],
    'confirmed': ['admit|承认'],
    'approve': ['admit|承认', 'agree|同意'],
    'approved': ['admit|承认', 'agree|同意'],
    'assign': ['arrange|安排', 'give|给'],
    'assigned': ['arrange|安排', 'give|给'],
    'escalate': ['tell|告诉', 'upper|上'],
    'escalated': ['tell|告诉', 'upper|上'],
    'deploy': ['arrange|安排', 'software|软件'],
    'deployed': ['arrange|安排', 'software|软件'],
    'deployment': ['arrange|安排', 'software|软件'],
    'migrate': ['move|搬', 'change|变'],
    'migration': ['move|搬', 'change|变'],
    'integrate': ['connect|连接', 'combine|结合'],
    'integration': ['connect|连接', 'combine|结合'],
    'onboard': ['study|学习', 'new|新'],
    'onboarded': ['study|学习', 'new|新'],
    'align': ['equal|相等', 'agree|同意'],
    'aligned': ['equal|相等', 'agree|同意'],
    'alignment': ['equal|相等', 'agree|同意'],
    'misalignment': ['equal|相等', 'neg|否'],
    'misalignments': ['equal|相等', 'neg|否'],
    'prioritize': ['Sequence|次序', 'important|重要'],
    'prioritized': ['Sequence|次序', 'important|重要'],
    'prioritization': ['Sequence|次序', 'important|重要'],
    'scope': ['Range|幅度'],
    'scoped': ['Range|幅度'],
    'scoping': ['Range|幅度'],
    'track': ['record|记录', 'follow|跟随'],
    'tracked': ['record|记录', 'follow|跟随'],
    'tracking': ['record|记录', 'follow|跟随'],
    'block': ['BlockUp|堵塞'],
    'blocked': ['BlockUp|堵塞'],
    'unblocked': ['BlockUp|堵塞', 'neg|否'],
    'depend': ['depend|依靠'],
    'dependent': ['depend|依靠'],
    'dependency': ['depend|依靠'],
    'dependencies': ['depend|依靠'],
    'comply': ['regulation|规矩'],
    'complied': ['regulation|规矩'],
    'compliant': ['regulation|规矩'],
    'noncompliant': ['regulation|规矩', 'neg|否'],
    # 名词
    'cohort': ['group|群体'],
    'gremlin': ['mishap|劫难'],
    'jurisdiction': ['Power|势力', 'Range|幅度'],
    'jurisdictional': ['Power|势力', 'Range|幅度'],
    'stakeholder': ['human|人', 'group|群体'],
    'stakeholders': ['human|人', 'group|群体'],
    'owner': ['human|人', 'official|官'],
    'owners': ['human|人', 'official|官'],
    'ownership': ['human|人', 'Power|势力'],
    'headcount': ['Amount|多少', 'human|人'],
    'capacity': ['Volume|容积', 'Ability|能力'],
    'bandwidth': ['Ability|能力', 'time|时间'],
    'effort': ['Strength|力量', 'time|时间'],
    'priority': ['Sequence|次序', 'important|重要'],
    'priorities': ['Sequence|次序', 'important|重要'],
    'severity': ['dangerous|危', 'Degree|程度'],
    'impact': ['change|变', 'important|重要'],
    'outcome': ['result|结果'],
    'outcomes': ['result|结果'],
    'initiative': ['plans|规划', 'act|行动'],
    'initiatives': ['plans|规划', 'act|行动'],
    'proposal': ['plans|规划', 'express|表示'],
    'requirement': ['need|需求', 'Standard|标准'],
    'requirements': ['need|需求', 'Standard|标准'],
    'specification': ['Standard|标准', 'express|表示'],
    'specifications': ['Standard|标准', 'express|表示'],
    'procedure': ['process|过程', 'Standard|标准'],
    'procedures': ['process|过程', 'Standard|标准'],
    'policy': ['regulation|规矩', 'plans|规划'],
    'policies': ['regulation|规矩', 'plans|规划'],
    'standard': ['Standard|标准'],
    'standards': ['Standard|标准'],
    'control': ['manage|管理', 'Power|势力'],
    'controls': ['manage|管理', 'Power|势力'],
    'evidence': ['prove|证明', 'fact|事情'],
    'attestation': ['prove|证明', 'document|文书'],
    'documentation': ['document|文书', 'record|记录'],
    'artifact': ['artifact|人工物'],
    'artifacts': ['artifact|人工物'],
    'deliverable': ['submit|交', 'produce|制造'],
    'deliverables': ['submit|交', 'produce|制造'],
    'signoff': ['admit|承认', 'end|终结'],
    'signoffs': ['admit|承认', 'end|终结'],
    'handoff': ['connect|连接', 'bear|承担'],
    'handoffs': ['connect|连接', 'bear|承担'],
    'timestamp': ['time|时间', 'record|记录'],
    'timestamps': ['time|时间', 'record|记录'],
    'deadline': ['due|到期', 'Boundary|界限'],
    'deadlines': ['due|到期', 'Boundary|界限'],
    'cadence': ['FrequencyValue|频度值', 'time|时间'],
    'sla': ['Standard|标准', 'plans|规划'],
    'metric': ['Amount|多少', 'delimit|划定'],
    'metrics': ['Amount|多少', 'delimit|划定'],
    'kpi': ['Amount|多少', 'delimit|划定'],
    'kpis': ['Amount|多少', 'delimit|划定'],
    'incident': ['mishap|劫难', 'event|事件'],
    'incidents': ['mishap|劫难', 'event|事件'],
    'outage': ['OutOfOrder|坏掉', 'time|时间'],
    'downtime': ['OutOfOrder|坏掉', 'time|时间'],
    'escalation': ['tell|告诉', 'upper|上'],
    'escalations': ['tell|告诉', 'upper|上'],
    'remediation': ['repair|修理', 'rescue|救助'],
    'remediations': ['repair|修理', 'rescue|救助'],
    'mitigation': ['remove|消除', 'dangerous|危'],
    'workaround': ['method|方法', 'temporary'],
    'rollback': ['return|还', 'again|再'],
    'failover': ['fail|失败', 'again|再'],
    'retention': ['SetAside|留存', 'time|时间'],
    'provisioning': ['provide|供', 'arrange|安排'],
    'deprovisioning': ['provide|供', 'neg|否'],
}

# 校验 + 清理
clean = {}
bad = []
for w, ss in CALIBRATE.items():
    ok = [s for s in ss if s in se]
    if len(ok) != len(ss):
        bad.append((w, [s for s in ss if s not in se]))
    if ok:
        clean[w] = ok
if bad:
    print('  ! 义原不存在，已剔除:')
    for w, ss in bad:
        print(f'    {w}: {ss}')

biz['sememe_override'].update(clean)
biz['stats']['abbr'] = len(biz['abbr'])
biz['stats']['sememe_override'] = len(biz['sememe_override'])
biz['stats']['proper_nouns'] = len(biz['proper_nouns'])
biz['version'] = '1.3'

raw = json.dumps(biz, ensure_ascii=False, indent=1)
open(p, 'w', encoding='utf-8').write(raw)
print(f'  → business.json {len(raw) / 1024 / 1024:.2f} MB')
print(f'  缩写 {len(biz["abbr"])}  义原校准 {len(biz["sememe_override"])}  专名 {len(biz["proper_nouns"])}')
