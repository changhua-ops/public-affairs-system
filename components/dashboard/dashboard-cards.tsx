type DashboardCardsProps = {
  projectCount: number
  highRiskCount: number
  overdueTaskCount: number
  receivedAmount: number
  executionRate: number
}

export function DashboardCards(props: DashboardCardsProps) {
  const cards = [
    { label: '项目总数', value: props.projectCount, description: '纳入统一台账管理', tone: 'info' },
    { label: '高风险', value: props.highRiskCount, description: '需优先跟进处置', tone: 'danger' },
    { label: '逾期任务', value: props.overdueTaskCount, description: '请及时协调推进', tone: 'warning' },
    { label: '资金到账', value: `${props.receivedAmount.toFixed(1)} 万元`, description: '累计到账资金', tone: 'success' },
    { label: '经费执行率', value: `${Math.round(props.executionRate * 100)}%`, description: '经费执行进度', tone: 'info' },
  ]

  return <section className="metric-grid" aria-label="核心指标">
    {cards.map((card) => <article key={card.label} className={`metric-card metric-card--${card.tone}`}>
      <span className="metric-card__label">{card.label}</span>
      <strong>{card.value}</strong>
      <span className="metric-card__description">{card.description}</span>
    </article>)}
  </section>
}
