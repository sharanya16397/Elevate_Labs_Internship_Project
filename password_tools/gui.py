#!/usr/bin/env python3
"""
Simple Tkinter GUI that lets you input personal info, generate a wordlist, and analyze a password.
Run: python gui.py
"""

import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import subprocess
import sys
import os

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))

def run_generator(name, pet, dates, extra, outfile):
    cmd = [sys.executable, os.path.join(PROJECT_DIR, 'generator.py'),
           '--name', name, '--pet', pet, '--dates', dates, '--extra', extra, '--out', outfile]
    try:
        subprocess.check_call(cmd)
        return True, f"Wordlist written to {outfile}"
    except subprocess.CalledProcessError as e:
        return False, str(e)

def run_analyzer(password):
    cmd = [sys.executable, os.path.join(PROJECT_DIR, 'analyzer.py'), '--password', password]
    try:
        out = subprocess.check_output(cmd, stderr=subprocess.STDOUT, text=True)
        return True, out
    except subprocess.CalledProcessError as e:
        return False, e.output

def choose_outfile():
    path = filedialog.asksaveasfilename(defaultextension=".txt", filetypes=[("Text files","*.txt")])
    if path:
        out_entry.delete(0, tk.END)
        out_entry.insert(0, path)

def generate_click():
    name = name_entry.get()
    pet = pet_entry.get()
    dates = dates_entry.get()
    extra = extra_entry.get()
    outfile = out_entry.get() or 'wordlist.txt'
    ok, msg = run_generator(name, pet, dates, extra, outfile)
    messagebox.showinfo("Generator", msg if ok else f"Error: {msg}")

def analyze_click():
    pw = pw_entry.get()
    ok, out = run_analyzer(pw)
    out_text.delete('1.0', tk.END)
    out_text.insert(tk.END, out)

root = tk.Tk()
root.title("Password Strength Analyzer + Wordlist Generator")

frm = ttk.Frame(root, padding=12)
frm.grid()

ttk.Label(frm, text="Names (comma sep)").grid(column=0, row=0, sticky='w')
name_entry = ttk.Entry(frm, width=40); name_entry.grid(column=1, row=0)

ttk.Label(frm, text="Pet names (comma sep)").grid(column=0, row=1, sticky='w')
pet_entry = ttk.Entry(frm, width=40); pet_entry.grid(column=1, row=1)

ttk.Label(frm, text="Dates/Years (comma sep)").grid(column=0, row=2, sticky='w')
dates_entry = ttk.Entry(frm, width=40); dates_entry.grid(column=1, row=2)

ttk.Label(frm, text="Extra words (comma sep)").grid(column=0, row=3, sticky='w')
extra_entry = ttk.Entry(frm, width=40); extra_entry.grid(column=1, row=3)

ttk.Label(frm, text="Output file").grid(column=0, row=4, sticky='w')
out_entry = ttk.Entry(frm, width=40); out_entry.grid(column=1, row=4)
ttk.Button(frm, text="Choose...", command=choose_outfile).grid(column=2, row=4)

ttk.Button(frm, text="Generate Wordlist", command=generate_click).grid(column=1, row=5, pady=8)

# Analyzer
ttk.Separator(frm).grid(column=0, row=6, columnspan=3, sticky='ew', pady=6)
ttk.Label(frm, text="Password to analyze").grid(column=0, row=7, sticky='w')
pw_entry = ttk.Entry(frm, width=40); pw_entry.grid(column=1, row=7)
ttk.Button(frm, text="Analyze", command=analyze_click).grid(column=2, row=7)

out_text = tk.Text(frm, width=80, height=12)
out_text.grid(column=0, row=8, columnspan=3, pady=8)

root.mainloop()
