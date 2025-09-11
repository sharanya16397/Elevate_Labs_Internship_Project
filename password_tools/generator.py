# generator.py
import itertools

def generate_wordlist(inputs):
    variations = []
    for word in inputs:
        # basic variations
        variations.append(word)
        variations.append(word.lower())
        variations.append(word.upper())
        variations.append(word.capitalize())
        
        # add years and numbers
        for year in ["2024", "2025", "123", "321"]:
            variations.append(word + year)
            variations.append(year + word)
    
    # combine words
    for combo in itertools.permutations(inputs, 2):
        variations.append("".join(combo))
    
    return set(variations)

if __name__ == "__main__":
    print("Enter 5 candidate words (names, pets, dates, etc.):")
    inputs = [input(f"Word {i+1}: ") for i in range(5)]
    
    wordlist = generate_wordlist(inputs)
    
    with open("wordlist.txt", "w") as f:
        for w in wordlist:
            f.write(w + "\n")
    
    print(f"✅ Wordlist generated with {len(wordlist)} entries → saved to wordlist.txt")
# Suppose 'wordlist' is a Python list or set of generated words
outfile = "wordlist.txt"   # file name (you can change)

with open(outfile, "w") as f:
    for word in wordlist:
        f.write(word + "\n")

print(f"✅ Wordlist saved successfully to {outfile}")
