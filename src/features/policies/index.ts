// API pública de policies: datos legales y textos de privacidad, términos y devoluciones.
export { getStorePolicies } from "./providers/read";
export { PoliciesForm } from "./components/policies-form";
export { PolicyPage } from "./components/policy-page";
export { POLICY_PAGES, SHIPPING_PAGE, publishedLinks } from "./core/policies";
export type { PolicyLink, PublishedPolicies } from "./core/policies";
export { LegalInfo } from "./components/legal-info";
