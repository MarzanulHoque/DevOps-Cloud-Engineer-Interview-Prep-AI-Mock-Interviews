# Lab 01 — ENTRYPOINT vs CMD (Exec Form)
# Matches lecture s03-l11: "02 03 What is the difference between ENTRYPOINT and CMD in a Dockerfile?"
#
# ENTRYPOINT fixes the executable (`ping`).
# CMD provides default arguments that `docker run <image> <args>` cleanly overrides.

FROM alpine:3.21

ENTRYPOINT ["ping"]
CMD ["-c", "3", "1.1.1.1"]
