--
-- PostgreSQL database dump
--

\restrict DWJyX3LKg8d3XVf0Gv78i06PVD3btritkHPa875iz0qYM7cQ6CvgSGbA1LsuZw3

-- Dumped from database version 17.12 (Homebrew)
-- Dumped by pg_dump version 17.12 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: cafes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cafes (id, name, city, address, geoapify_place_id) FROM stdin;
1	Columbus Café & Co	Toronto	Columbus Café & Co, 99 John Street, Toronto, ON M5V 2E2, Canada	517187f2aaf3d853c05944931020e8d24540f00103f901ca6ad2df02000000920313436f6c756d62757320436166c3a9202620436f
3	Rhythm Zero	New York City	328 Bleecker St, New York, NY 10014, United States	\N
5	The Arch Café	Toronto	The Arch Café, 293 Augusta Avenue, Toronto, ON M5T 2M2, Canada	514dc7ad93c4d953c059106e3ff905d44540f00103f90164b4841f0200000092030e546865204172636820436166c3a9
6	Impact Kitchen	Toronto	88 Queens Quay W, Toronto, ON, Canada M5J 0B6	\N
7	Impact	Toronto	Impact, Adelaide Street West, Toronto, ON M5V 3C1, Canada	512ddf443e79d953c0590ffa0d3dbdd24540f00103f901d6ed238501000000920306496d70616374
8	Neo Coffee Bar	Toronto	Neo Coffee Bar, 12 Gloucester Street, Toronto, ON M4Y 1L5, Canada	51b5e21b0a9fd853c059e7c8a96c58d54540f00103f901d7b699f00000000092030e4e656f20436f6666656520426172
9	The Library Coffee	Toronto	The Library Coffee, 917 Queen Street West, Toronto, ON M6J 1G5, Canada	5118c6826767da53c059621148fd9ad24540f00103f901d282c07701000000920312546865204c69627261727920436f66666565
10	Mofer Coffee	Toronto	Mofer Coffee, 1001 Queen Street West, Toronto, ON M6J 1H4, Canada	51e8c715cdb9da53c059fcc1230a77d24540f00103f90152902b130200000092030c4d6f66657220436f66666565
11	Mofer Coffee	Toronto	224 Wellington St W, Toronto, ON, Canada M5V 3W1	\N
12	Boxcar Social	Toronto	Boxcar Social, 1208 Yonge Street, Toronto, ON M4T 1W1, Canada	51c1c1dec410d953c059ab899fdf41d74540f00103f9013c15fa420000000092030d426f7863617220536f6369616c
13	The Cornerstone	Guelph	The Cornerstone, 1 Wyndham Street North, Guelph, ON N1H 4E2, Canada	511f2d29d2d80f54c0598b70a44cb4c54540f00103f9019d4031310000000092030f54686520436f726e657273746f6e65
14	Cafe Princess	Toronto	Cafe Princess, Finch Avenue West, Toronto, ON M2M 4G3, Canada	510dbbef189eda53c0593c375642c1e34540f00103f9012bd0f1530100000092030d43616665205072696e63657373
15	Cafe23	Toronto	Cafe23 28 Queen St W, Toronto, ON, Canada M6J 1E8	\N
\.


--
-- Name: cafes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cafes_id_seq', 15, true);


--
-- PostgreSQL database dump complete
--

\unrestrict DWJyX3LKg8d3XVf0Gv78i06PVD3btritkHPa875iz0qYM7cQ6CvgSGbA1LsuZw3

