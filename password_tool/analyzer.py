import argparse
import json
import hashlib
import requests
from zxcvbn import zxcvbn

def hibp_check(password):
    sha1pwd = hashlib.sha1(password.encode('utf-8')).hexdigest().upper()
    prefix, suffix = sha1pwd[:5], sha1pwd[5:]
    try:
        res = requests.get(f"https://api.pwnedpasswords.com/range/{prefix}", timeout=10)
        if res.status_code != 200:
            return None
        return any(line.split(':')[0] == suffix for line in res.text.splitlines())
    except:
        return None

def analyze_password(password):
    result = zxcvbn(password)
    return {
        "score": result["score"],
        "feedback": result["feedback"],
        "breached": hibp_check(password),
        "crack_time_display": result["crack_times_display"]
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("-p", "--password")
    args = parser.parse_args()

    pwd = args.password if args.password else input("Enter a password: ")
    out = analyze_password(pwd)
    print(json.dumps(out, indent=2))
