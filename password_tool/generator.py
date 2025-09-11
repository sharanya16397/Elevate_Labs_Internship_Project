LEET = {'a':'4','o':'0','s':'5','i':'1','e':'3'}

def leet_permutations(word):
    results = set([word])
    for i, ch in enumerate(word):
        if ch.lower() in LEET:
            for base in list(results):
                results.add(base[:i] + LEET[ch.lower()] + base[i+1:])
    return results

def generate_wordlist(keywords, years, separators):
    for kw in keywords:
        for year in years:
            for sep in separators:
                yield f"{kw}{sep}{year}"
                yield f"{year}{sep}{kw}"
        for w in leet_permutations(kw):
            yield w

if __name__ == "__main__":
    keywords = ["alice", "bob"]
    years = ["1990","2025"]
    separators = ["","_","!"]
    with open("wordlist.txt","w") as f:
        for pwd in generate_wordlist(keywords, years, separators):
            f.write(pwd+"\n")

