/* Listas fijas de la tarea (iguales para todos los participantes), generadas con generar_listas.py.
   Reglas de la lista 05A original: ver LEEME.txt. "estudio" está en el orden de la grilla (fila por fila);
   "prueba" está en el orden en que se presentan las preguntas. lado = lado de la respuesta correcta. */
const LISTAS = {
 "practica": {
  "lista": "EFTRBACNVHJKMYISODW",
  "estudio": [
   [
    "E",
    "F"
   ],
   [
    "T",
    "R"
   ],
   [
    "B",
    "B"
   ],
   [
    "A",
    "C"
   ],
   [
    "N",
    "C"
   ],
   [
    "F",
    "V"
   ],
   [
    "H",
    "H"
   ],
   [
    "J",
    "J"
   ],
   [
    "K",
    "M"
   ],
   [
    "B",
    "N"
   ],
   [
    "Y",
    "I"
   ],
   [
    "R",
    "C"
   ],
   [
    "E",
    "S"
   ],
   [
    "N",
    "M"
   ],
   [
    "O",
    "N"
   ],
   [
    "E",
    "C"
   ],
   [
    "R",
    "R"
   ],
   [
    "D",
    "T"
   ],
   [
    "A",
    "W"
   ],
   [
    "W",
    "W"
   ]
  ],
  "prueba": [
   {
    "objetivo": [
     "E",
     "F"
    ],
    "distractor": [
     "A",
     "A"
    ],
    "lado": "derecha",
    "posicion_en_grilla": 1
   },
   {
    "objetivo": [
     "A",
     "C"
    ],
    "distractor": [
     "N",
     "N"
    ],
    "lado": "derecha",
    "posicion_en_grilla": 4
   },
   {
    "objetivo": [
     "B",
     "N"
    ],
    "distractor": [
     "R",
     "T"
    ],
    "lado": "izquierda",
    "posicion_en_grilla": 10
   },
   {
    "objetivo": [
     "B",
     "B"
    ],
    "distractor": [
     "C",
     "W"
    ],
    "lado": "izquierda",
    "posicion_en_grilla": 3
   },
   {
    "objetivo": [
     "K",
     "M"
    ],
    "distractor": [
     "M",
     "M"
    ],
    "lado": "izquierda",
    "posicion_en_grilla": 9
   }
  ]
 },
 "bloques": [
  {
   "lista": "QWERTYUIO",
   "estudio": [
    [
     "W",
     "Q"
    ],
    [
     "R",
     "E"
    ],
    [
     "Y",
     "U"
    ],
    [
     "T",
     "R"
    ],
    [
     "I",
     "O"
    ],
    [
     "U",
     "Y"
    ],
    [
     "Q",
     "T"
    ],
    [
     "O",
     "I"
    ],
    [
     "E",
     "W"
    ],
    [
     "T",
     "Y"
    ],
    [
     "W",
     "E"
    ],
    [
     "I",
     "U"
    ],
    [
     "R",
     "T"
    ],
    [
     "Q",
     "O"
    ],
    [
     "E",
     "R"
    ],
    [
     "O",
     "Q"
    ],
    [
     "Y",
     "T"
    ],
    [
     "Q",
     "W"
    ],
    [
     "U",
     "I"
    ],
    [
     "T",
     "Q"
    ]
   ],
   "prueba": [
    {
     "objetivo": [
      "Q",
      "O"
     ],
     "distractor": [
      "R",
      "I"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 14
    },
    {
     "objetivo": [
      "I",
      "U"
     ],
     "distractor": [
      "Q",
      "Y"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 12
    },
    {
     "objetivo": [
      "E",
      "R"
     ],
     "distractor": [
      "U",
      "Q"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 15
    },
    {
     "objetivo": [
      "T",
      "Y"
     ],
     "distractor": [
      "I",
      "Q"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 10
    },
    {
     "objetivo": [
      "E",
      "W"
     ],
     "distractor": [
      "T",
      "O"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 9
    },
    {
     "objetivo": [
      "Y",
      "U"
     ],
     "distractor": [
      "T",
      "E"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 3
    },
    {
     "objetivo": [
      "W",
      "Q"
     ],
     "distractor": [
      "O",
      "R"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 1
    },
    {
     "objetivo": [
      "O",
      "I"
     ],
     "distractor": [
      "W",
      "T"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 8
    },
    {
     "objetivo": [
      "T",
      "Q"
     ],
     "distractor": [
      "W",
      "U"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 20
    },
    {
     "objetivo": [
      "W",
      "E"
     ],
     "distractor": [
      "I",
      "R"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 11
    },
    {
     "objetivo": [
      "R",
      "T"
     ],
     "distractor": [
      "Q",
      "I"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 13
    },
    {
     "objetivo": [
      "U",
      "I"
     ],
     "distractor": [
      "E",
      "T"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 19
    },
    {
     "objetivo": [
      "R",
      "E"
     ],
     "distractor": [
      "Y",
      "Q"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 2
    },
    {
     "objetivo": [
      "Q",
      "T"
     ],
     "distractor": [
      "E",
      "Y"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 7
    },
    {
     "objetivo": [
      "U",
      "Y"
     ],
     "distractor": [
      "R",
      "O"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 6
    },
    {
     "objetivo": [
      "Q",
      "W"
     ],
     "distractor": [
      "O",
      "T"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 18
    },
    {
     "objetivo": [
      "Y",
      "T"
     ],
     "distractor": [
      "U",
      "W"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 17
    },
    {
     "objetivo": [
      "O",
      "Q"
     ],
     "distractor": [
      "T",
      "W"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 16
    },
    {
     "objetivo": [
      "T",
      "R"
     ],
     "distractor": [
      "Q",
      "U"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 4
    },
    {
     "objetivo": [
      "I",
      "O"
     ],
     "distractor": [
      "Y",
      "E"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 5
    }
   ]
  },
  {
   "lista": "ASDFGHJKL",
   "estudio": [
    [
     "A",
     "S"
    ],
    [
     "J",
     "K"
    ],
    [
     "G",
     "A"
    ],
    [
     "S",
     "D"
    ],
    [
     "F",
     "G"
    ],
    [
     "L",
     "K"
    ],
    [
     "H",
     "G"
    ],
    [
     "F",
     "D"
    ],
    [
     "J",
     "H"
    ],
    [
     "A",
     "L"
    ],
    [
     "D",
     "S"
    ],
    [
     "L",
     "A"
    ],
    [
     "K",
     "J"
    ],
    [
     "S",
     "A"
    ],
    [
     "D",
     "F"
    ],
    [
     "A",
     "G"
    ],
    [
     "H",
     "J"
    ],
    [
     "G",
     "F"
    ],
    [
     "K",
     "L"
    ],
    [
     "G",
     "H"
    ]
   ],
   "prueba": [
    {
     "objetivo": [
      "A",
      "L"
     ],
     "distractor": [
      "D",
      "G"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 10
    },
    {
     "objetivo": [
      "D",
      "F"
     ],
     "distractor": [
      "L",
      "G"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 15
    },
    {
     "objetivo": [
      "K",
      "L"
     ],
     "distractor": [
      "A",
      "H"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 19
    },
    {
     "objetivo": [
      "F",
      "G"
     ],
     "distractor": [
      "H",
      "L"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 5
    },
    {
     "objetivo": [
      "J",
      "H"
     ],
     "distractor": [
      "F",
      "S"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 9
    },
    {
     "objetivo": [
      "S",
      "D"
     ],
     "distractor": [
      "J",
      "A"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 4
    },
    {
     "objetivo": [
      "H",
      "G"
     ],
     "distractor": [
      "D",
      "A"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 7
    },
    {
     "objetivo": [
      "F",
      "D"
     ],
     "distractor": [
      "K",
      "G"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 8
    },
    {
     "objetivo": [
      "K",
      "J"
     ],
     "distractor": [
      "H",
      "A"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 13
    },
    {
     "objetivo": [
      "S",
      "A"
     ],
     "distractor": [
      "K",
      "F"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 14
    },
    {
     "objetivo": [
      "L",
      "K"
     ],
     "distractor": [
      "A",
      "J"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 6
    },
    {
     "objetivo": [
      "A",
      "G"
     ],
     "distractor": [
      "L",
      "H"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 16
    },
    {
     "objetivo": [
      "D",
      "S"
     ],
     "distractor": [
      "G",
      "K"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 11
    },
    {
     "objetivo": [
      "G",
      "H"
     ],
     "distractor": [
      "S",
      "F"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 20
    },
    {
     "objetivo": [
      "L",
      "A"
     ],
     "distractor": [
      "J",
      "S"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 12
    },
    {
     "objetivo": [
      "H",
      "J"
     ],
     "distractor": [
      "F",
      "K"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 17
    },
    {
     "objetivo": [
      "G",
      "F"
     ],
     "distractor": [
      "A",
      "D"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 18
    },
    {
     "objetivo": [
      "A",
      "S"
     ],
     "distractor": [
      "G",
      "L"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 1
    },
    {
     "objetivo": [
      "J",
      "K"
     ],
     "distractor": [
      "G",
      "D"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 2
    },
    {
     "objetivo": [
      "G",
      "A"
     ],
     "distractor": [
      "S",
      "J"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 3
    }
   ]
  },
  {
   "lista": "ZXCVBNMP",
   "estudio": [
    [
     "Z",
     "P"
    ],
    [
     "N",
     "M"
    ],
    [
     "Z",
     "X"
    ],
    [
     "M",
     "C"
    ],
    [
     "N",
     "B"
    ],
    [
     "X",
     "C"
    ],
    [
     "B",
     "V"
    ],
    [
     "P",
     "M"
    ],
    [
     "Z",
     "B"
    ],
    [
     "C",
     "V"
    ],
    [
     "M",
     "P"
    ],
    [
     "X",
     "Z"
    ],
    [
     "V",
     "C"
    ],
    [
     "M",
     "N"
    ],
    [
     "P",
     "Z"
    ],
    [
     "B",
     "N"
    ],
    [
     "C",
     "M"
    ],
    [
     "B",
     "Z"
    ],
    [
     "C",
     "X"
    ],
    [
     "V",
     "B"
    ]
   ],
   "prueba": [
    {
     "objetivo": [
      "M",
      "N"
     ],
     "distractor": [
      "X",
      "B"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 14
    },
    {
     "objetivo": [
      "B",
      "Z"
     ],
     "distractor": [
      "C",
      "N"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 18
    },
    {
     "objetivo": [
      "P",
      "M"
     ],
     "distractor": [
      "Z",
      "V"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 8
    },
    {
     "objetivo": [
      "C",
      "X"
     ],
     "distractor": [
      "V",
      "P"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 19
    },
    {
     "objetivo": [
      "B",
      "V"
     ],
     "distractor": [
      "M",
      "Z"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 7
    },
    {
     "objetivo": [
      "Z",
      "X"
     ],
     "distractor": [
      "M",
      "B"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 3
    },
    {
     "objetivo": [
      "M",
      "C"
     ],
     "distractor": [
      "N",
      "P"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 4
    },
    {
     "objetivo": [
      "P",
      "Z"
     ],
     "distractor": [
      "M",
      "X"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 15
    },
    {
     "objetivo": [
      "N",
      "M"
     ],
     "distractor": [
      "C",
      "Z"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 2
    },
    {
     "objetivo": [
      "C",
      "V"
     ],
     "distractor": [
      "Z",
      "M"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 10
    },
    {
     "objetivo": [
      "B",
      "N"
     ],
     "distractor": [
      "V",
      "Z"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 16
    },
    {
     "objetivo": [
      "M",
      "P"
     ],
     "distractor": [
      "B",
      "C"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 11
    },
    {
     "objetivo": [
      "X",
      "Z"
     ],
     "distractor": [
      "P",
      "N"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 12
    },
    {
     "objetivo": [
      "C",
      "M"
     ],
     "distractor": [
      "B",
      "X"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 17
    },
    {
     "objetivo": [
      "Z",
      "B"
     ],
     "distractor": [
      "P",
      "V"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 9
    },
    {
     "objetivo": [
      "X",
      "C"
     ],
     "distractor": [
      "B",
      "M"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 6
    },
    {
     "objetivo": [
      "V",
      "B"
     ],
     "distractor": [
      "N",
      "C"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 20
    },
    {
     "objetivo": [
      "Z",
      "P"
     ],
     "distractor": [
      "C",
      "B"
     ],
     "lado": "izquierda",
     "posicion_en_grilla": 1
    },
    {
     "objetivo": [
      "V",
      "C"
     ],
     "distractor": [
      "X",
      "M"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 13
    },
    {
     "objetivo": [
      "N",
      "B"
     ],
     "distractor": [
      "Z",
      "C"
     ],
     "lado": "derecha",
     "posicion_en_grilla": 5
    }
   ]
  }
 ],
 "semilla_generador": 2026
};
