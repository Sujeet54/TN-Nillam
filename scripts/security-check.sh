#!/bin/bash
# TN NILLAM - Security Testing Script
# Run this before every deployment

echo "========================================="
echo "  TN NILLAM SECURITY PRE-DEPLOY CHECK"
echo "========================================="
echo ""

# 1. Dependency Audit
echo "[1/6] Checking dependencies for vulnerabilities..."
npm audit --production 2>&1 | tail -3
echo ""

# 2. Build Check
echo "[2/6] Building production bundle..."
npm run build 2>&1 | tail -3
echo ""

# 3. Check for exposed secrets
echo "[3/6] Checking for exposed secrets..."
if grep -r "GOCSPX\|service_role\|sk_live\|pk_live" src/ --include="*.ts" --include="*.tsx" 2>/dev/null; then
  echo "❌ FAIL: Potential secrets found in source code!"
  exit 1
else
  echo "✅ PASS: No secrets found in source code"
fi
echo ""

# 4. Check for XSS-prone patterns
echo "[4/6] Checking for XSS-prone patterns..."
if grep -r "dangerouslySetInnerHTML\|eval(\|\.innerHTML\|document\.write(" src/ --include="*.ts" --include="*.tsx" 2>/dev/null; then
  echo "❌ FAIL: XSS-prone patterns found!"
  exit 1
else
  echo "✅ PASS: No XSS-prone patterns found"
fi
echo ""

# 5. Check .env is gitignored
echo "[5/6] Checking .env is gitignored..."
if grep -q "^\.env$" .gitignore && grep -q "^\.env\.local$" .gitignore; then
  echo "✅ PASS: .env files are gitignored"
else
  echo "❌ FAIL: .env files not properly gitignored!"
  exit 1
fi
echo ""

# 6. Check HTTPS enforced
echo "[6/6] Checking Supabase URL uses HTTPS..."
if grep -q "https://" .env; then
  echo "✅ PASS: Supabase URL uses HTTPS"
else
  echo "❌ FAIL: Supabase URL should use HTTPS!"
  exit 1
fi
echo ""

echo "========================================="
echo "  ALL SECURITY CHECKS PASSED ✅"
echo "========================================="
echo ""
echo "Additional recommended checks:"
echo "  - Run OWASP ZAP on staging environment"
echo "  - Test with Burp Suite Community Edition"
echo "  - Check securityheaders.com after deployment"
echo "  - Run ssllabs.com/ssltest after deployment"
