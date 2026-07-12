import { PolicyListClient } from '@/components/policies/policy-list-client'
import { getProjectRepository } from '@/lib/server-repository'

export default function PoliciesPage() {
  return <main className="container"><PolicyListClient items={getProjectRepository().listPolicyOpportunities()} /></main>
}
