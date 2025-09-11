#!/usr/bin/env python3
"""
Password Strength Analyzer

Usage:
  python analyzer.py --password hunter2
  python analyzer.py --file passwords.txt --out report.txt
"""

import argparse
import sys
import math

try:
    from zxcvbn import zxcvbn
    ZXCVBN_AVAILABLE = True
except Exception:
    ZXCVBN_AVAILABLE = False

def shannon_entropy(s):
    # compute Shannon entropy in bits
    if not s:
        return 0.0
    import collections
    freq = collections.Counter(s)
    length = len(s)
    ent = 0.0
    for c, count in freq.items():
        p = count / length
        ent -= p * math.log2(p)
    return ent * length  # bits

def score_from_entropy(bits):
    # rough mapping to 0-4
    if bits < 28:
        return 0
    elif bits < 36:
        return 1
    elif bits < 60:
        return 2
    elif bits < 80:
        return 3
    else:
        return 4

def analyze_password(pw):
    out = {}
    out['password'] = pw
    out['length'] = len(pw)
    out['entropy_bits'] = shannon_entropy(pw)
    out['score_by_entropy'] = score_from_entropy(out['entropy_bits'])
    if ZXCVBN_AVAILABLE:
        zx = zxcvbn(pw)
        out['zxcvbn_score'] = zx.get('score', None)
        out['zxcvbn_feedback'] = zx.get('feedback', {})
        out['zxcvbn_guesses'] = zx.get('guesses', None)
    else:
        out['zxcvbn_score'] = None
        out['zxcvbn_feedback'] = {'warning': 'zxcvbn not installed, entropy fallback used.'}
        out['zxcvbn_guesses'] = None
    return out

def print_report(r):
    print("Password: {}".format(r['password']))
    print("Length: {}".format(r['length']))
    print("Shannon entropy (bits): {:.2f}".format(r['entropy_bits']))
    print("Score (entropy-based 0-4): {}".format(r['score_by_entropy']))
    if r['zxcvbn_score'] is not None:
        print("zxcvbn score (0-4): {}".format(r['zxcvbn_score']))
        if r['zxcvbn_feedback']:
            print("zxcvbn feedback warning: {}".format(r['zxcvbn_feedback'].get('warning')))
    else:
        print("zxcvbn: not available, installed? pip install zxcvbn-python")
        if r['zxcvbn_feedback']:
            print("Fallback note: {}".format(r['zxcvbn_feedback'].get('warning')))
    print("-" * 40)

def main():
    ap = argparse.ArgumentParser(description="Password strength analyzer")
    ap.add_argument('--password', type=str, help='Single password to analyze')
    ap.add_argument('--file', type=str, help='File with passwords (one per line)')
    ap.add_argument('--out', type=str, help='Optional output file to write report')
    args = ap.parse_args()

    results = []
    if args.password:
        results.append(analyze_password(args.password))
    elif args.file:
        try:
            with open(args.file, 'r', encoding='utf-8') as f:
                for ln in f:
                    pw = ln.rstrip('\n')
                    if pw.strip():
                        results.append(analyze_password(pw))
        except FileNotFoundError:
            print(f"File not found: {args.file}", file=sys.stderr)
            sys.exit(2)
    else:
        print("Provide --password or --file", file=sys.stderr)
        sys.exit(1)

    # print and optionally write
    out_lines = []
    for r in results:
        # collect textual report
        lines = []
        lines.append(f"Password: {r['password']}")
        lines.append(f"Length: {r['length']}")
        lines.append("Shannon entropy (bits): {:.2f}".format(r['entropy_bits']))
        lines.append(f"Score (entropy-based 0-4): {r['score_by_entropy']}")
        if r['zxcvbn_score'] is not None:
            lines.append(f"zxcvbn score (0-4): {r['zxcvbn_score']}")
            if r['zxcvbn_feedback']:
                lines.append("zxcvbn warning: {}".format(r['zxcvbn_feedback'].get('warning')))
        else:
            lines.append("zxcvbn: not installed — install via `pip install zxcvbn-python` for richer feedback.")
        lines.append("-" * 40)
        out_text = "\n".join(lines)
        out_lines.append(out_text)
        print(out_text)

    if args.out:
        with open(args.out, 'w', encoding='utf-8') as f:
            f.write("\n".join(out_lines))
        print(f"[+] Written report to {args.out}")

if __name__ == '__main__':
    main()
