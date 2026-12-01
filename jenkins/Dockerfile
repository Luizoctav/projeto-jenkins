FROM node:22-bookworm-slim AS node
FROM docker:27-cli AS docker_cli
FROM jenkins/jenkins:lts-jdk21

USER root
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=docker_cli /usr/local/bin/docker /usr/local/bin/docker
USER jenkins

COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

COPY jenkins.yaml /opt/jenkins/jenkins.yaml
